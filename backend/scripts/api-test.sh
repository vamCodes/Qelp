#!/usr/bin/env bash
# Runs every Qelp API in dependency order and prints ok / FAIL for each request.
#
# Before running:   npm run seed:catalog && npm run seed:resources   (and npm run dev in another window)
# Run from backend: bash scripts/api-test.sh
# Needs: curl and node (you already have both).
#
# If register fails with 400, edit REG1/REG2 below to match the body that works in Postman.

API="${API:-http://localhost:4000}"
RUN=$RANDOM
PW="password123"
U1="tester1_$RUN"
U2="tester2_$RUN"


CLEANUP_DB="${CLEANUP_DB:-${MONGODB_URI:-}}"

cleanup() {
  if [ -n "${CLEANUP_DB:-}" ]; then
    mongosh "$CLEANUP_DB" --quiet --eval "
      const users = db.users.find({ username: { \$in: [\"$U1\", \"$U2\"] } }, { _id: 1 }).toArray();
      const uids = users.map(u => u._id);
      const discIds = db.discussions.find({ author_id: { \$in: uids } }, { _id: 1 }).toArray().map(d => d._id);
      db.replies.deleteMany({ \$or: [{ author_id: { \$in: uids } }, { discussion_id: { \$in: discIds } }] });
      db.discussions.deleteMany({ author_id: { \$in: uids } });
      db.bookmarks.deleteMany({ user_id: { \$in: uids } });
      db.lists.deleteMany({ user_id: { \$in: uids } });
      db.journalentries.deleteMany({ user_id: { \$in: uids } });
      db.users.deleteMany({ _id: { \$in: uids } });
    " >/dev/null 2>&1 || true
  fi
}
trap cleanup EXIT

PASS=0
FAIL=0

# pick 'a.b.0.c' reads that path out of the JSON on stdin
pick() {
  node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const o=JSON.parse(s);const v=process.argv[1].split(".").reduce((a,k)=>a==null?a:a[k],o);console.log(v==null?"":v)}catch{console.log("")}})' "$1"
}

# call METHOD PATH TOKEN [BODY]  ->  sets STATUS and BODY
call() {
  local method=$1 path=$2 token=$3 body=${4:-}
  local args=(-s -w $'\n%{http_code}' -X "$method" -H "Content-Type: application/json")
  if [ -n "$token" ]; then args+=(-H "Authorization: Bearer $token"); fi
  if [ -n "$body" ]; then args+=(-d "$body"); fi
  local out
  out=$(curl "${args[@]}" "$API$path")
  STATUS=${out##*$'\n'}
  BODY=${out%$'\n'*}
}

# check LABEL EXPECTED_STATUS
check() {
  if [ "$STATUS" = "$2" ]; then
    PASS=$((PASS + 1)); echo "  ok    $1"
  else
    FAIL=$((FAIL + 1)); echo "  FAIL  $1  (expected $2, got $STATUS)  $(echo "$BODY" | cut -c1-160)"
  fi
}

FAKE="65f000000000000000000000"
# The profile your register endpoint requires. If register still returns 400 and names a missing
# field, add that field here. Example: PROFILE='{"fitness_level":"beginner","goals":"sleep better"}'
PROFILE='{"fitness_level":"beginner"}'
REG1="{\"username\":\"$U1\",\"email\":\"$U1@test.com\",\"password\":\"$PW\",\"profile\":$PROFILE}"
REG2="{\"username\":\"$U2\",\"email\":\"$U2@test.com\",\"password\":\"$PW\",\"profile\":$PROFILE}"

echo "Testing $API  (run id $RUN)"

echo; echo "1. Auth"
call POST /api/auth/register "" "$REG1";                                   check "register user 1" 201
call POST /api/auth/register "" "$REG1";                                   check "register user 1 again (duplicate)" 409
call POST /api/auth/register "" "$REG2";                                   check "register user 2" 201
call POST /api/auth/login "" "{\"email\":\"$U1@test.com\",\"password\":\"wrongpass1\"}"; check "login with wrong password" 401
call POST /api/auth/login "" "{\"email\":\"$U1@test.com\",\"password\":\"$PW\"}";        check "login user 1" 200
T1=$(echo "$BODY" | pick token)
call POST /api/auth/login "" "{\"email\":\"$U2@test.com\",\"password\":\"$PW\"}";        check "login user 2" 200
T2=$(echo "$BODY" | pick token)
call GET /api/auth/me "$T1";                                               check "me with token" 200
call GET /api/auth/me "";                                                  check "me without token" 401
if [ -z "$T1" ] || [ -z "$T2" ]; then echo; echo "No tokens, so the rest cannot run. Fix the auth steps above first."; exit 1; fi

echo; echo "2. Catalog"
call GET /api/activities "";                                               check "list activities" 200
ACT=$(echo "$BODY" | pick activities.0._id)
ACT2=$(echo "$BODY" | pick activities.1._id)
call GET "/api/activities?category=yoga" "";                               check "filter category=yoga" 200
call GET "/api/activities?category=banana" "";                             check "invalid category" 400
call GET "/api/activities/$ACT" "";                                        check "get one activity" 200
call GET "/api/activities/$FAKE" "";                                       check "activity that does not exist" 404
call GET /api/topics "";                                                   check "list topics" 200
TOPIC=$(echo "$BODY" | pick topics.0._id)
if [ -z "$ACT" ] || [ -z "$TOPIC" ]; then echo "  (no activities or topics found: run npm run seed:catalog)"; fi

echo; echo "3. Lists"
call POST /api/lists "$T1" '{"list_name":"Morning","visibility":"public"}'; check "create public list" 201
LIST=$(echo "$BODY" | pick list._id)
call POST /api/lists "$T1" '{"list_name":"Morning"}';                      check "duplicate list name" 409
call POST /api/lists "$T1" '{"list_name":"Secret"}';                       check "create private list" 201
SECRET=$(echo "$BODY" | pick list._id)
call POST "/api/lists/$LIST/items" "$T1" "{\"activity_id\":\"$ACT\"}";     check "add activity" 201
call POST "/api/lists/$LIST/items" "$T1" "{\"activity_id\":\"$ACT\"}";     check "add same activity again" 409
call POST "/api/lists/$LIST/items" "$T1" "{\"activity_id\":\"$FAKE\"}";    check "add activity that does not exist" 404
call POST "/api/lists/$LIST/items" "$T1" "{\"activity_id\":\"$ACT2\"}";    check "add second activity" 201
call GET "/api/lists/$LIST" "$T1";                                         check "get my list" 200
call GET /api/lists "$T1";                                                 check "my lists" 200
call PATCH "/api/lists/$LIST" "$T1" '{"description":"Easy start"}';        check "update list" 200
call GET "/api/lists/$LIST" "$T2";                                         check "user 2 reads PUBLIC list" 200
call GET "/api/lists/$SECRET" "$T2";                                       check "user 2 reads PRIVATE list" 404
call PATCH "/api/lists/$LIST" "$T2" '{"description":"hack"}';              check "user 2 edits my list" 404
call DELETE "/api/lists/$LIST" "$T2";                                      check "user 2 deletes my list" 404
call DELETE "/api/lists/$LIST/items/$ACT" "$T1";                           check "remove activity from list" 200
call DELETE "/api/lists/$LIST" "$T1";                                      check "delete list" 204
call DELETE "/api/lists/$SECRET" "$T1";                                    check "delete private list" 204
call GET /api/lists "";                                                    check "lists without token" 401

echo; echo "4. Journal"
call POST /api/journal "$T1" '{"entry_date":"2026-11-29","mood":"okay","content":"Walked 30 min"}'; check "create entry 1" 201
call POST /api/journal "$T1" '{"entry_date":"2026-11-30","mood":"drained","content":"Tired day"}';   check "create entry 2" 201
call POST /api/journal "$T1" "{\"entry_date\":\"2026-12-01\",\"mood\":\"excited\",\"content\":\"Yoga\",\"activities\":[{\"activity_id\":\"$ACT\",\"duration_minutes\":30}]}"; check "create entry with activity" 201
ENTRY=$(echo "$BODY" | pick entry._id)
call POST /api/journal "$T1" "{\"entry_date\":\"2026-12-01\",\"mood\":\"okay\",\"content\":\"x\",\"activities\":[{\"activity_id\":\"$FAKE\",\"duration_minutes\":10}]}"; check "entry with unknown activity" 404
call POST /api/journal "$T1" '{"entry_date":"2026-12-01","mood":"amazing","content":"x"}';           check "invalid mood" 400
call POST /api/journal "$T1" '{"entry_date":"2026-12-01","mood":"okay"}';                            check "missing content" 400
call GET /api/journal "$T1";                                               check "list entries" 200
call GET "/api/journal?from=2026-11-30&to=2026-12-01" "$T1";               check "entries in a date range" 200
call GET "/api/journal/$ENTRY" "$T1";                                      check "get one entry" 200
call PATCH "/api/journal/$ENTRY" "$T1" '{"mood":"calm"}';                  check "update entry" 200
call GET "/api/journal/$ENTRY" "$T2";                                      check "user 2 reads my entry" 404
call DELETE "/api/journal/$ENTRY" "$T2";                                   check "user 2 deletes my entry" 404
call DELETE "/api/journal/$ENTRY" "$T1";                                   check "delete entry" 204
call GET /api/journal "";                                                  check "journal without token" 401                                                 check "journal without token" 401

echo; echo "5. Resources"
call GET /api/resources "";                                                check "list resources" 200
RES=$(echo "$BODY" | pick resources.0._id)
call GET "/api/resources?q=sleep" "";                                      check "text search" 200
call GET "/api/resources?topic=$TOPIC" "";                                 check "filter by topic" 200
call GET "/api/resources?type=banana" "";                                  check "invalid type" 400
call GET "/api/resources/$RES" "";                                         check "get one resource" 200
call GET "/api/resources/$FAKE" "";                                        check "resource that does not exist" 404
if [ -z "$RES" ]; then echo "  (no resources found: run npm run seed:resources)"; fi

echo; echo "6. Bookmarks"
call POST /api/bookmarks "$T1" "{\"resource_id\":\"$RES\"}";               check "add bookmark" 201
call POST /api/bookmarks "$T1" "{\"resource_id\":\"$RES\"}";               check "bookmark again" 409
call POST /api/bookmarks "$T1" "{\"resource_id\":\"$FAKE\"}";              check "bookmark unknown resource" 404
call GET /api/bookmarks "$T1";                                             check "my bookmarks" 200
call DELETE "/api/bookmarks/$RES" "$T1";                                   check "remove bookmark" 204
call DELETE "/api/bookmarks/$RES" "$T1";                                   check "remove it again" 404
call GET /api/bookmarks "";                                                check "bookmarks without token" 401

echo; echo "7. Discussions and replies"
call POST /api/discussions "$T1" "{\"topic_id\":\"$TOPIC\",\"title\":\"Sleep tips?\",\"body\":\"What helps you?\"}"; check "create discussion" 201
DID=$(echo "$BODY" | pick discussion._id)
call POST /api/discussions "$T1" "{\"topic_id\":\"$FAKE\",\"title\":\"x\",\"body\":\"y\"}";   check "discussion in unknown topic" 404
call POST /api/discussions "$T1" "{\"topic_id\":\"$TOPIC\",\"title\":\"\",\"body\":\"y\"}";   check "empty title" 400
call GET "/api/discussions?topic=$TOPIC" "$T1";                            check "discussions in a topic" 200
call GET "/api/discussions/$DID" "$T1";                                    check "get one discussion" 200
call PATCH "/api/discussions/$DID" "$T1" '{"title":"Better sleep tips?"}'; check "author edits title" 200
call PATCH "/api/discussions/$DID" "$T2" '{"title":"hijack"}';             check "other user edits title" 403
call PATCH "/api/discussions/$DID" "$T1" '{"status":"closed"}';            check "member changes status" 403
call POST "/api/discussions/$DID/replies" "$T2" '{"body":"Try a fixed bedtime"}'; check "user 2 replies" 201
RID=$(echo "$BODY" | pick reply._id)
call POST "/api/discussions/$DID/replies" "$T1" '{"body":"Thanks!"}';      check "user 1 replies" 201
call POST "/api/discussions/$DID/replies" "$T1" '{"body":""}';             check "empty reply" 400
call GET "/api/discussions/$DID/replies" "$T1";                            check "list replies" 200
call DELETE "/api/discussions/$DID/replies/$RID" "$T1";                    check "delete someone else's reply" 403
call DELETE "/api/discussions/$DID/replies/$RID" "$T2";                    check "delete own reply" 204
call DELETE "/api/discussions/$DID" "$T2";                                 check "other user deletes discussion" 403
call DELETE "/api/discussions/$DID" "$T1";                                 check "author deletes discussion" 204
call GET "/api/discussions/$DID" "$T1";                                    check "deleted discussion is gone" 404
call GET "/api/discussions/$DID/replies" "$T1";                            check "its replies are gone too" 404

echo
echo "Passed: $PASS   Failed: $FAIL"
echo "(This run left 2 test users: $U1 and $U2.)"
[ "$FAIL" -eq 0 ]