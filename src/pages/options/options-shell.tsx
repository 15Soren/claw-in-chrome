// @ts-nocheck
// src/pages/options/options-shell.tsx —— Batch ②③ 由 options.page.ts 按域拆分。
// 页面壳 ce（Tab/路由/主题）
// 跨 chunk 符号保持原相对引用（index-5uYI7rOK / index-BVS4T5_D / useStorageState-hbwNMVUA / PermissionManager-9s959502，同目录 assets/）。
import { u as e, M as t, R as a } from "./index-5uYI7rOK.js";
import { r as s, j as n, R as r } from "./index-BVS4T5_D.js";
import {
  v as i,
  Q as o,
  al as l,
  am as d,
  V as c,
  ao as m,
  aa as h,
  P as p,
  X as u,
  B as x,
  aj as f,
  Z as g,
  _ as b,
  E as y,
  a8 as v,
  ac as j,
  ab as w,
  K as k,
  ad as M,
  ae as N,
  af as C,
  ag as A,
  N as S,
  a5 as E,
  ak as D,
  ap as L,
  aq as H,
} from "./useStorageState-hbwNMVUA.js";
import {
  S as T,
  m as F,
  c as Z,
  g as O,
  r as I,
  p as z,
  n as R,
  o as _,
} from "./PermissionManager-9s959502.js";
const __cpOptionsDebugLog = (e, t, a) => {
  try {
    globalThis.__CP_OPTIONS_DEBUG__?.log(e, t, a);
  } catch {}
};
import { P, B, V, W, U, Y, $, q, G } from "./options-icons";
import { cpGithubUpdateStrings, cpGithubUpdateInterpolate, cpGetOptionsLocaleKey, cpGetGithubUpdateStrings, cpOptionsNavStrings, cpGetOptionsNavStrings, __cpOptionsSettingsTabTokenPermissions, __cpOptionsSettingsTabTokenPrompts, __cpOptionsSettingsTabTokenOptions, __cpOptionsSettingsTabTokenInternal, __cpOptionsSettingsTabTokens, __cpOptionsSettingsTabDefaultToken, __cpOptionsSettingsTabWhitelist, __cpOptionsHashParamProviderKey, __cpOptionsHashParamTruthyValue, __cpOptionsHashParamProviderAliasSessions, __cpOptionsHashParamProviderAliasPrompts, __cpOptionsHashChangeEventName, cpGetSettingsTabFromHash, cpGetOptionsSubviewFromHash, __cpOptionsSettingsTabHashParser, __cpOptionsSubviewHashParser, __cpOptionsProviderSubviewToken, __cpOptionsSessionSubviewToken, __cpOptionsPromptSubviewToken, __cpOptionsMcpSubviewToken, cpGithubSendRuntimeMessage, __cpOptionsGithubRuntimeMessageBridge } from "./options-nav-locale";
import { J } from "./options-subviews";
import { Q, X, ne, re } from "./options-primitives";
import { te } from "./options-general-section";
import { oe } from "./options-prompts-section";

export function ce() {
  const intl = e();
  const navStrings = cpGetOptionsNavStrings(intl?.locale || "en-US");
  const { isAuthenticated: a } = E();
  // internal tab（调试/内部）在当前构建中被关闭：保持为 false 以避免暴露额外入口
  const i = false;
  const [o, l] = s.useState("");
  const [d, c] = s.useState(() =>
    cpGetSettingsTabFromHash(window.location.hash),
  );
  const [providerSubview, setProviderSubview] = s.useState(() =>
    cpGetOptionsSubviewFromHash(window.location.hash),
  );
  // custom-provider-settings.js 会通过这些 DOM id 做跨脚本挂载/导航联动（属于隐式契约）
  const __cpOptionsProviderNavItemId = "cp-options-provider-nav-item";
  const __cpOptionsSessionNavItemId = "cp-options-session-nav-item";
  const __cpOptionsPromptNavItemId = "cp-options-prompt-nav-item";
  const __cpOptionsMcpNavItemId = "cp-options-mcp-nav-item";
  const __cpOptionsNavHrefPermissions = "/settings/permissions";
  const __cpOptionsNavHrefPrompts = "/settings/prompts";
  const __cpOptionsNavHrefOptions = "/settings/options";
  const __cpOptionsNavHrefOptionsProvider = "/settings/options?provider=true";
  const __cpOptionsNavHrefOptionsSession = "/settings/options?provider=session";
  const __cpOptionsNavHrefOptionsPrompt = "/settings/options?provider=prompt";
  const __cpOptionsNavHrefOptionsMcp = "/settings/options?provider=mcp";
  // options 子视图 hash 片段（用于写入 window.location.hash）
  const __cpOptionsHashFragmentOptions = "options";
  const __cpOptionsHashFragmentOptionsProvider = "options?provider=true";
  const __cpOptionsHashFragmentOptionsSession = "options?provider=session";
  const __cpOptionsHashFragmentOptionsPrompt = "options?provider=prompt";
  const __cpOptionsHashFragmentOptionsMcp = "options?provider=mcp";
  const __cpOptionsCustomProviderContract =
    globalThis.__CP_CONTRACT__?.customProvider || {};
  const __cpOptionsAccountBootstrapStorageKey =
    __cpOptionsCustomProviderContract.ANTHROPIC_API_KEY_STORAGE_KEY ||
    T.ANTHROPIC_API_KEY;
  const __cpOptionsAccountBootstrapReader = O;
  s.useEffect(() => {
    __cpOptionsDebugLog("options.page.mount", {
      hash: window.location.hash,
      isAuthenticated: a,
    });
    return () => {
      __cpOptionsDebugLog("options.page.unmount", {
        hash: window.location.hash,
      });
    };
  }, []);
  s.useEffect(() => {
    __cpOptionsAccountBootstrapReader(__cpOptionsAccountBootstrapStorageKey)
      .then((e) => {
        __cpOptionsDebugLog("options.page.apiKey.loaded", {
          hasApiKey: !!e,
        });
        if (e) {
          l(e);
        }
      })
      .catch((e) => {
        __cpOptionsDebugLog(
          "options.page.apiKey.error",
          {
            error: e,
          },
          "error",
        );
      });
  }, []);
  s.useEffect(() => {
    // 语义锚点：options 页 hash -> 状态同步入口（一级 tab、二级子视图）
    const e = () => {
      const e = window.location.hash.slice(1);
      const [t, a] = e.split("?");
      const s = __cpOptionsSettingsTabWhitelist.includes(t)
        ? t
        : __cpOptionsSettingsTabDefaultToken;
      let i = "";
      if (a) {
        const e = new URLSearchParams(a);
        const s = String(e.get(__cpOptionsHashParamProviderKey) || "")
          .trim()
          .toLowerCase();
        if (
          s === __cpOptionsHashParamTruthyValue ||
          s === __cpOptionsProviderSubviewToken
        ) {
          i = __cpOptionsProviderSubviewToken;
        } else if (
          s === __cpOptionsSessionSubviewToken ||
          s === __cpOptionsHashParamProviderAliasSessions
        ) {
          i = __cpOptionsSessionSubviewToken;
        } else if (
          s === __cpOptionsPromptSubviewToken ||
          s === __cpOptionsHashParamProviderAliasPrompts
        ) {
          i = __cpOptionsPromptSubviewToken;
        } else if (s === __cpOptionsMcpSubviewToken) {
          i = __cpOptionsMcpSubviewToken;
        }
      }
      return {
        tab: s,
        optionsSubview: s === __cpOptionsSettingsTabTokenOptions ? i : "",
      };
    };
    const __cpOptionsHashStateReader = e;
    const t = () => {
      const {
        tab: t,
        optionsSubview: r,
      } = __cpOptionsHashStateReader();
      __cpOptionsDebugLog("options.page.hash.parsed", {
        hash: window.location.hash,
        tab: t,
        optionsSubview: r,
      });
      c(t);
      setProviderSubview(r);
    };
    const {
      tab: a,
      optionsSubview: r,
    } = __cpOptionsHashStateReader();
    __cpOptionsDebugLog("options.page.hash.initial", {
      hash: window.location.hash,
      tab: a,
      optionsSubview: r,
    });
    c(a);
    setProviderSubview(r);
    window.addEventListener(__cpOptionsHashChangeEventName, t);
    return () => {
      window.removeEventListener(__cpOptionsHashChangeEventName, t);
    };
  }, []);
  // 语义锚点：一级 tab 点击后，直接写回 window.location.hash 并清空 options 子视图。
  const f = (e) => {
    __cpOptionsDebugLog("options.page.tab.click", {
      nextTab: e,
      previousTab: d,
    });
    c(e);
    setProviderSubview("");
    window.location.hash = e;
  };
  const __cpOptionsSettingsTabHashWriter = f;
  // 语义锚点：options 二级子视图切换（provider/session/prompt/mcp -> hash 持久化）
  const g = (e) => {
    __cpOptionsDebugLog("options.page.subview.click", {
      nextSubview: e,
      previousSubview: providerSubview,
      previousTab: d,
    });
    c(__cpOptionsSettingsTabTokenOptions);
    setProviderSubview(e);
    window.location.hash =
      e === __cpOptionsProviderSubviewToken
        ? __cpOptionsHashFragmentOptionsProvider
        : e === __cpOptionsSessionSubviewToken
          ? __cpOptionsHashFragmentOptionsSession
          : e === __cpOptionsPromptSubviewToken
            ? __cpOptionsHashFragmentOptionsPrompt
            : e === __cpOptionsMcpSubviewToken
              ? __cpOptionsHashFragmentOptionsMcp
            : __cpOptionsHashFragmentOptions;
  };
  const __cpOptionsSubviewHashWriter = g;
  s.useEffect(() => {
    __cpOptionsDebugLog("options.page.state.tab", {
      activeTab: d,
      optionsSubview: providerSubview,
      hasApiKey: !!o,
      isAuthenticated: a,
    });
  }, [d, providerSubview, o, a]);
  return n.jsxs("div", {
    "data-theme": "claude",
    children: [
      n.jsxs(X, {
        large: true,
        mdTitle: n.jsx("div", {
          className: "flex flex-col pl-3",
          children: n.jsx("span", {
            children: n.jsx(t, {
              defaultMessage: "Claw in Chrome settings",
              id: "eDHTgRaIJG",
            }),
          }),
        }),
        sticky: true,
        children: [],
      }),
      n.jsxs(Q, {
        children: [
          n.jsx("div", {
            className: "mb-4 md:hidden pl-3",
            children: n.jsx("h1", {
              className: "font-heading text-text-200 flex items-center gap-1.5",
              children: n.jsx(t, {
                defaultMessage: "Settings",
                id: "D3idYvSLF9",
              }),
            }),
          }),
          n.jsxs("div", {
            className:
              "grid md:grid-cols-[220px_minmax(0px,_1fr)] gap-x-8 w-full max-w-6xl my-4 md:my-8",
            children: [
              n.jsxs("nav", {
                className:
                  "w-full overflow-x-auto -m-2 p-2 self-start md:sticky md:top-4 relative z-10 mb-4 md:mb-0",
                children: [
                  n.jsxs("ul", {
                    className: "flex gap-1 md:flex-col mb-0",
                    children: [
                      n.jsx("li", {
                        children: n.jsx(ne, {
                          href: __cpOptionsNavHrefPermissions,
                          isActive:
                            d === __cpOptionsSettingsTabTokenPermissions,
                          onClick: () =>
                            f(__cpOptionsSettingsTabTokenPermissions),
                          children: n.jsx(t, {
                            defaultMessage: "Permissions",
                            id: "SFuk1vRI4X",
                          }),
                        }),
                      }),
                      n.jsx("li", {
                        children: n.jsx(ne, {
                          href: __cpOptionsNavHrefPrompts,
                          isActive: d === __cpOptionsSettingsTabTokenPrompts,
                          onClick: () => f(__cpOptionsSettingsTabTokenPrompts),
                          children: n.jsx(t, {
                            defaultMessage: "Shortcuts",
                            id: "7FAwwkYilD",
                          }),
                        }),
                      }),
                      n.jsx("li", {
                        children: n.jsx(ne, {
                          href: __cpOptionsNavHrefOptions,
                          isActive:
                            d === __cpOptionsSettingsTabTokenOptions &&
                            providerSubview === "",
                          onClick: () => f(__cpOptionsSettingsTabTokenOptions),
                          children: n.jsx(t, {
                            defaultMessage: "Options",
                            id: "NDV5MqT9ww",
                          }),
                        }),
                      }),
                      n.jsx("li", {
                        id: __cpOptionsProviderNavItemId,
                        children: n.jsx(ne, {
                          href: __cpOptionsNavHrefOptionsProvider,
                          isActive:
                            d === __cpOptionsSettingsTabTokenOptions &&
                            providerSubview === __cpOptionsProviderSubviewToken,
                          onClick: () => g(__cpOptionsProviderSubviewToken),
                          children: navStrings.provider,
                        }),
                      }),
                      n.jsx("li", {
                        id: __cpOptionsSessionNavItemId,
                        children: n.jsx(ne, {
                          href: __cpOptionsNavHrefOptionsSession,
                          isActive:
                            d === __cpOptionsSettingsTabTokenOptions &&
                            providerSubview === __cpOptionsSessionSubviewToken,
                          onClick: () => g(__cpOptionsSessionSubviewToken),
                          children: navStrings.session,
                        }),
                      }),
                      n.jsx("li", {
                        id: __cpOptionsPromptNavItemId,
                        children: n.jsx(ne, {
                          href: __cpOptionsNavHrefOptionsPrompt,
                          isActive:
                            d === __cpOptionsSettingsTabTokenOptions &&
                            providerSubview === __cpOptionsPromptSubviewToken,
                          onClick: () => g(__cpOptionsPromptSubviewToken),
                          children: navStrings.prompt,
                        }),
                      }),
                      n.jsx("li", {
                        id: __cpOptionsMcpNavItemId,
                        children: n.jsx(ne, {
                          href: __cpOptionsNavHrefOptionsMcp,
                          isActive:
                            d === __cpOptionsSettingsTabTokenOptions &&
                            providerSubview === __cpOptionsMcpSubviewToken,
                          onClick: () => g(__cpOptionsMcpSubviewToken),
                          children: navStrings.mcp,
                        }),
                      }),
                      i,
                    ],
                  }),
                ],
              }),
              n.jsxs("div", {
                children: [
                  d === __cpOptionsSettingsTabTokenPermissions && n.jsx(te, {}),
                  d === __cpOptionsSettingsTabTokenPrompts && n.jsx(oe, {}),
                  d === __cpOptionsSettingsTabTokenOptions &&
                    n.jsx(J, {
                      subview: providerSubview,
                    }),
                  d === __cpOptionsSettingsTabTokenInternal && i,
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
[
  {
    category: "general",
    label: "General",
    prompts: [
      {
        prompt:
          "Summarize this page and extract the key insights, main arguments, and important data points.",
        command: "summarize",
      },
      {
        prompt:
          "Research this topic by visiting multiple authoritative websites and gathering key information. Open each source in a new tab, read through the content, and summarize the main findings from each source.",
        command: "research",
      },
      {
        prompt:
          "Compare prices and features for this product across at least 5 different websites. Create a comparison table showing: price, shipping costs, delivery time, return policy, and any special features or bundles. Highlight the best overall value and explain why.",
        command: "compare-prices",
      },
      {
        prompt:
          "Fill out this form or application with the information I provide. Before submitting, show me a screenshot of the completed form for review. If there are multiple steps, take a screenshot at each step so I can verify the information is correct.",
        command: "fill-form",
      },
      {
        prompt:
          "Extract all the important data from this page (tables, lists, contact info, prices, etc.) and organize it in a clear, structured format that I can easily copy.",
        command: "extract",
      },
      {
        prompt:
          "Find and click through all the links on this page to discover what's available. Create a summary of what each major section or link leads to.",
        command: "explore",
      },
    ],
  },
  {
    category: "email",
    label: "Email",
    prompts: [
      {
        prompt:
          "Go through my recent emails and help me unsubscribe from promotional/marketing emails. \n\nFocus on: retail promotions, marketing newsletters, sales emails, and automated promotional content. DO NOT unsubscribe from: transactional emails (receipts, shipping notifications), account security emails, or emails that appear to be personal/conversational. \n\nStart with emails from the last 2 weeks. Before unsubscribing from anything, give me a full list of the different emails you plan to unsubscribe from so I can confirm you're identifying the right types of emails. When you do this, make sure to ask me if there's any of those emails you should not unsubscribe from.\n\nFor each promotional email you find: (1) Look for and click the native \"unsubscribe\" button from google (top of the email, next to sender email address); (2) Keep a running list of what you've unsubscribed from.",
        command: "unsubscribe",
      },
      {
        prompt:
          "Go through my email inbox and archive all emails where: (A) I don't need to take any actions; AND (B) where the email does not appear to be from an actual human (personal tone, specific to me, conversational).\n\nIf an email only meets one of those two criteria, don't archive it.\n\nEmails to archive covers things like general notifications, calendar invitations / acceptances, promotions etc.\n\nRemember – the archive button is the one that is second on the left. It has a down arrow sign within a folder. Make sure that you are not clicking the 'labels' button (second from the right, rectangular type of button that points right), and don't press \"move to\" as well (third from the right, folder icon with right arrow). DO NOT MARK AS SPAM (which is third button from left, the exclamation mark (\"report spam\" button).\n\nBefore you click to archive the first time, take a screenshot when you hover on the \"archive\" button to confirm that you are taking the action intended.\n\nAfter you click to archive, make sure to take a screenshot before taking any further actions so that you don't get lost.\n\nAlso archive any google automatic reminder emails for following up on emails I've sent in the past that haven't gotten a response.",
        command: "archive",
      },
      {
        prompt:
          "Go through my inbox and draft thoughtful responses to emails that require my attention. For each email that needs a response: \n\n1) Read the full context and any previous thread messages within that same email chain; (2) Draft a response that maintains my professional tone while being warm and helpful; (3) Save as a draft but DO NOT send. Once you've written the draft, Click on the \"back\" button in the top bar, which is the far left button and directly on left of the archive button, which takes you back to inbox and automatically saves the draft. Focus on emails from the last 3 days.\n\nOnly click into emails that you think need a response when looking at the sender and subject line – don't click into automated notifications, calendar invites etc.\n\nFor an email that needs a response, make sure you click in and expand each of the previous emails within the chain. You can see the collapsed preview state in the middle / top side of the email chain, with the number of how many previous emails are in the thread. Make sure to click into each one to get all the context, don't skip out on this.\n\nAfter you've drafted the email, click on the \"back to inbox\" button (left pointing arrow) that is the far left button on the top bar (the button is on the left of the archive button). This will take you back to inbox, and you can then go onto the next email.",
        command: "draft-responses",
      },
      {
        prompt:
          "Extract action items and deadlines from all unread emails and create a prioritized task list.",
        command: "actions",
      },
      {
        prompt:
          "Go through my sent emails from the last week and identify any that haven't received a response. Create a list of who I'm waiting to hear back from and what about.",
        command: "follow-ups",
      },
      {
        prompt:
          "Review my email drafts folder and help me finish or send any drafts that have been sitting there. Show me each draft and ask what action to take.",
        command: "review-drafts",
      },
    ],
  },
  {
    category: "docs",
    label: "Docs",
    prompts: [
      {
        prompt:
          "Create a comprehensive document from my outline, researching and writing each section with proper formatting.",
        command: "create-doc",
      },
      {
        prompt:
          "Review this document for clarity, grammar, structure, and factual accuracy, then implement improvements.",
        command: "review",
      },
      {
        prompt:
          "Generate an executive summary and key takeaways from this long document.",
        command: "summarize-doc",
      },
      {
        prompt:
          "Convert this document to different formats while preserving all formatting, images, and data.",
        command: "convert",
      },
      {
        prompt:
          "Merge multiple documents into one cohesive file, removing duplicates and organizing content logically.",
        command: "merge",
      },
      {
        prompt:
          "Create a presentation from this document with slides, speaker notes, and visual elements.",
        command: "present",
      },
    ],
  },
  {
    category: "calendar",
    label: "Calendar",
    prompts: [
      {
        prompt:
          "Find the optimal meeting time for all participants across different time zones and schedule it.",
        command: "schedule",
      },
      {
        prompt:
          "Analyze my calendar patterns and suggest ways to optimize for productivity and work-life balance.",
        command: "optimize",
      },
      {
        prompt:
          "Resolve all scheduling conflicts by proposing alternative times and notifying affected parties.",
        command: "conflicts",
      },
      {
        prompt:
          "Block focus time for deep work based on my priorities and energy patterns throughout the day.",
        command: "focus",
      },
      {
        prompt:
          "Plan a multi-day event with sessions, breaks, and logistics, sending invites to all participants.",
        command: "event",
      },
      {
        prompt:
          "Create recurring meetings with smart scheduling that avoids holidays and conflicts.",
        command: "recurring",
      },
    ],
  },
  {
    category: "linkedin",
    label: "LinkedIn",
    prompts: [
      {
        prompt:
          "Write an engaging LinkedIn post about this topic that will resonate with my professional network.",
        command: "post",
      },
      {
        prompt:
          "Optimize my entire LinkedIn profile with keywords, compelling descriptions, and strategic positioning.",
        command: "profile",
      },
      {
        prompt:
          "Identify and connect with relevant professionals in my industry with personalized messages.",
        command: "network",
      },
      {
        prompt:
          "Search for jobs matching my skills, apply with tailored resumes, and track application status.",
        command: "jobs",
      },
      {
        prompt:
          "Research this company's culture, recent news, and key employees to prepare for outreach or interviews.",
        command: "company",
      },
      {
        prompt:
          "Analyze my LinkedIn analytics and suggest content strategies to increase engagement and reach.",
        command: "analytics",
      },
    ],
  },
].flatMap((e) => e.prompts);

