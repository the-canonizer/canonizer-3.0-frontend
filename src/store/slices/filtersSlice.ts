import { createSlice } from "@reduxjs/toolkit";

import {
  isHiddenAlgorithm,
  supportedAlgorithm,
} from "../../constants/algorithmConstants";

// A retired algorithm can still reach the filter from a persisted store, an old
// ?algo= link or a saved default_algo, so drop it back to the default here
// rather than at each of the call sites.
const withSupportedAlgorithm = (filterObject) =>
  isHiddenAlgorithm(filterObject?.algorithm)
    ? { ...filterObject, algorithm: supportedAlgorithm(filterObject.algorithm) }
    : filterObject;

export const filtersSlice = createSlice({
  name: "filters",
  initialState: {
    filterObject: {
      page_number: 1,
      page_size: 15,
      nameSpace: "/General/",
      namespace_id: 1,
      asofdate: Date.now() / 1000,
      asof: "default",
      filterByScore: 0,
      algorithm: "blind_popularity",
      search: "",
      includeReview: false,
      is_archive: 0,
      exclude_bots: 1,
    },
    selectedCampNode: null,
    current_date: new Date().valueOf(),
    viewThisVersionCheck: false,
    showDrawer: false,
    showForumDrawer: false,
    campWithScoreValue: 10,
    onlyMyTopicsCheck: false,
    selectAlgoBrowsePage: false,
    selectCanonCatsPage: "",
    selectCanonNameCatsPage: "All",
    treeExpandValue: 10,
  },
  reducers: {
    setFilterCanonizedTopics: (state, action) => {
      state.filterObject = withSupportedAlgorithm({
        ...state.filterObject,
        ...action.payload,
        includeReview: false,
      });
    },
    setIsReviewCanonizedTopics: (state, action) => {
      state.filterObject = withSupportedAlgorithm({
        ...state.filterObject,
        ...action.payload,
      });
    },
    setCurrentCamp: (state, action) => {
      state.selectedCampNode = action.payload;
    },
    setViewThisVersion: (state, action) => {
      state.viewThisVersionCheck = action.payload;
    },
    setExcludeBotsFilter: (state, action) => {
      state.filterObject = {
        ...state.filterObject,
        exclude_bots: action.payload ? 1 : 0,
      };
    },
    setCurrentDate: (state, action) => {
      state.current_date = action.payload;
    },
    setShowDrawer: (state, action) => {
      state.showDrawer = action.payload;
    },
    setCampWithScorevalue: (state, action) => {
      state.campWithScoreValue = action.payload;
    },
    setShowForumDrawer: (state, action) => {
      state.showForumDrawer = action.payload;
    },
    setOnlyMyTopic: (state, action) => {
      state.onlyMyTopicsCheck = action.payload;
    },
    setRemoveFilters: (state, action) => {
      state.filterObject = withSupportedAlgorithm(action.payload);
    },
    setSelectAlgoBrowsePage: (state, action) => {
      state.selectAlgoBrowsePage = action.payload;
    },
    setSelectCanonCatsPage: (state, action) => {
      state.selectCanonCatsPage = action.payload?.canon_id;
      state.selectCanonNameCatsPage = action.payload?.canon_name;
    },
    setTreeExpandValue: (state, action) => {
      state.treeExpandValue = action.payload;
    },
  },
});

export const {
  setFilterCanonizedTopics,
  setIsReviewCanonizedTopics,
  setCurrentCamp,
  setViewThisVersion,
  setExcludeBotsFilter,
  setCurrentDate,
  setShowDrawer,
  setCampWithScorevalue,
  setShowForumDrawer,
  setOnlyMyTopic,
  setRemoveFilters,
  setSelectAlgoBrowsePage,
  setSelectCanonCatsPage,
  setTreeExpandValue,
} = filtersSlice.actions;

export default filtersSlice.reducer;
