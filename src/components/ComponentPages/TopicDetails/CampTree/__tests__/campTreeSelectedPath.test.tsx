import CampTree from "../";
import { cleanup, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import React from "react";
import configureMockStore from "redux-mock-store";
import { RouterContext } from "next/dist/shared/lib/router-context";
import { NextRouter } from "next/router";

afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

const router = (): NextRouter =>
  ({
    basePath: "",
    pathname: "",
    route: "/",
    query: { camp: ["88-Theories-of-Consciousness", "9-Comp-Functionalism"] },
    asPath: "/topic/88-Theories-of-Consciousness/9-Comp-Functionalism",
    back: jest.fn(),
    beforePopState: jest.fn(),
    prefetch: jest.fn(),
    push: jest.fn(),
    reload: jest.fn(),
    replace: jest.fn(),
    events: { on: jest.fn(), off: jest.fn(), emit: jest.fn() },
    isFallback: false,
    isLocaleDomain: false,
    isReady: true,
    defaultLocale: "en",
    domainLocales: [],
    isPreview: false,
  } as any);

const node = (camp_id, title, score, children = {}) => ({
  topic_id: 88,
  camp_id,
  title,
  review_title: title,
  link: `/topic/88-Theories-of-Consciousness/${camp_id}-${title.replace(/ /g, "-")}`,
  review_link: `/topic/88-Theories-of-Consciousness/${camp_id}-${title.replace(/ /g, "-")}`,
  score,
  full_score: score,
  is_valid_as_of_time: true,
  is_disabled: 0,
  is_one_level: 0,
  is_archive: 0,
  direct_archive: 0,
  subscribed_users: [],
  support_tree: [],
  children,
});

// Same shape as production topic 88: camps 19 and 8 are below the 10% auto-expand
// threshold, so only the explicit path can open them.
const tree = {
  "1": {
    ...node(1, "Theories of Consciousness", 74, {
      "19": node(19, "Property Dualism", 5, {
        "8": node(8, "Functional Prprty Dualism", 4, {
          "9": node(9, "Comp Functionalism", 1, {}),
        }),
      }),
    }),
    collapsedTreeCampIds: [1, 19, 8, 9],
  },
};

const makeStore = () =>
  configureMockStore()({
    auth: { authenticated: false, loggedInUser: {} },
    topicDetails: {
      tree: [tree],
      currentTopicRecord: { topic_num: 88, camp_num: 9, namespace_id: 1 },
      currentCampRecord: { topic_num: 88, camp_num: 9 },
    },
    filters: {
      filterObject: {
        asof: "default",
        filterByScore: "0",
        algorithm: "blind_popularity",
        namespace_id: 1,
      },
      treeExpandValue: 10,
      viewThisVersionCheck: false,
    },
    utils: { score_checkbox: false },
    topic: {},
  });

const renderTree = () =>
  render(
    <Provider store={makeStore()}>
      <RouterContext.Provider value={router()}>
        <CampTree
          prevTreeValueRef={{ current: 10 }}
          setSupportTreeForCamp={jest.fn()}
          setTotalCampScoreForSupportTree={jest.fn()}
          scrollToCampStatement={jest.fn()}
        />
      </RouterContext.Provider>
    </Provider>
  );

describe("CampTree keeps the selected camp visible", () => {
  test("fresh load opens the full path to a low-score camp", () => {
    renderTree();
    expect(screen.getByText("Comp Functionalism")).toBeInTheDocument();
  });

  test("session keys containing the camp but not its ancestors still open the path", () => {
    // Poisoned state: saved from a stale tree, or after the user collapsed a parent.
    sessionStorage.setItem(
      "value",
      JSON.stringify([{ topic_id: 88, sessionexpandsKeys: ["1", "9"] }])
    );
    renderTree();
    expect(screen.getByText("Comp Functionalism")).toBeInTheDocument();
    const saved = JSON.parse(sessionStorage.getItem("value"))[0]
      .sessionexpandsKeys;
    expect(saved).toEqual(expect.arrayContaining(["1", "19", "8", "9"]));
  });
});
