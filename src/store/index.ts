import { createStore } from "redux";
import { createWrapper } from "next-redux-wrapper";
import { combineReducers, configureStore } from "@reduxjs/toolkit";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  PURGE,
  REGISTER,
  REHYDRATE,
  persistStore,
} from "redux-persist";
import storage from "redux-persist/lib/storage";

import {
  supportedAlgorithm,
  withoutHiddenAlgorithms,
} from "../constants/algorithmConstants";

// reducers
import homePageSlice from "./slices/homePageSlice";
import filtersSlice from "./slices/filtersSlice";
import recentActivitiesSlice from "./slices/recentActivitiesSlice";
import Auth from "./slices/authSlice";
import Tree from "./slices/campDetailSlice";
import UiReducer from "./slices/uiSlice";
import TopicSlice from "./slices/topicSlice";
import ForumSlice from "./slices/campForumSlice";
import campNewsSlice from "./slices/news";
import notifications from "./slices/notificationSlice";
import supportTreeCard from "./slices/supportTreeCard";
import utilsSlice from "./slices/utilsSlice";
import loadingSlice from "./slices/loading";
import hotTopicSlice from "./slices/hotTopicSlice";
import searchSlice from "./slices/searchSlice";
import tagsSlice from "./slices/tagsSlice";
import algorithms from "./slices/algoSlice";

// reducers

let combinedReducer = combineReducers({
  auth: Auth,
  topicDetails: Tree,
  homePage: homePageSlice,
  recentActivities: recentActivitiesSlice,
  ui: UiReducer,
  topic: TopicSlice,
  filters: filtersSlice,
  campNews: campNewsSlice,
  forum: ForumSlice,
  supportTreeCard: supportTreeCard,
  notifications,
  utils: utilsSlice,
  loading: loadingSlice,
  hotTopic: hotTopicSlice,
  searchSlice: searchSlice,
  tag: tagsSlice,
  algorithms: algorithms,
});

const rootReducer = (state, action) => {
  if (action.type === "auth/setLogout") {
    state.filters = undefined;
  }
  const nextState = combinedReducer(state, action);
  // The bot-exclusion toggle must never be restored from storage — it defaults ON on every
  // load so a refresh always lands on the canonical "ignore AI agent scores" view regardless
  // of whatever value was persisted in a prior session.
  if (action.type === REHYDRATE) {
    return {
      ...nextState,
      // homePage is persisted, so a returning session rehydrates whatever algorithm
      // list was cached before one was retired -- and every dropdown skips the refetch
      // while that list is non-empty. Strip retired algorithms on the way back in.
      homePage: {
        ...nextState.homePage,
        algorithms: withoutHiddenAlgorithms(nextState.homePage?.algorithms),
      },
      filters: {
        ...nextState.filters,
        filterObject: {
          ...nextState.filters?.filterObject,
          algorithm: supportedAlgorithm(
            nextState.filters?.filterObject?.algorithm
          ),
          exclude_bots: 1,
        },
      },
      topicDetails: {
        ...nextState.topicDetails,
        excludeBotsFromRefineFilter: true,
      },
    };
  }
  return nextState;
};

const persistConfig = {
  key: "root",
  storage,
  whitelist: [
    "auth",
    "filters",
    "topic",
    "forum",
    "supportTreeCard",
    "topicDetails",
    "utils",
    "recentActivities",
    "homePage",
    "searchSlice",
    "tag",
    // "hotTopic",
  ],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
  // .concat(logger),
});

const makeStore = () => createStore(persistedReducer);
const persistor = persistStore(store);

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;

export interface State {
  tree: string;
}

export { persistor, store };

export const wrapper = createWrapper(makeStore, { debug: false });
