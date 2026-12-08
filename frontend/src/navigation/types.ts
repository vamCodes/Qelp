export type RootParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  Tabs: undefined;
  ListDetail: { id: string; name: string };
  JournalEntry: { id: string };
  JournalEditor: undefined;
  Discussion: { id: string };
  NewDiscussion: { topicId?: string | undefined } | undefined;
};

export type TabParamList = {
  Discover: undefined;
  Lists: undefined;
  Journal: undefined;
  Community: undefined;
  Profile: undefined;
};
