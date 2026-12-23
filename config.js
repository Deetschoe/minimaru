/*
  Site settings. The only thing you need to change here is SHEET_ENDPOINT.

  SHEET_ENDPOINT
    The "Web app URL" you get after deploying google-apps-script/Code.gs from
    your Google Sheet (see README.md, "Connect the Google Sheet").
    It looks like: https://script.google.com/macros/s/AKfy.../exec
    While this is empty the site will not accept sign-ups or applications,
    and the swap/return form on the support page opens an email instead.
*/
window.MINIMARU_CONFIG = {
  SHEET_ENDPOINT: "https://script.google.com/macros/s/AKfycbwJ9_LHWDEMoCUQBZG7bJOtP61Zl-Id0-__SL97AmdU4_vTMLww306CB4Nkj67u426u/exec",

  // Creator application: how many designs someone must / may pick.
  MIN_PICKS: 1,
  MAX_PICKS: 4,

  // Next drop, used for the countdown on the home page.
  // January 3, 2027 at 3:00 PM EST (-05:00). The date wording itself is in index.html.
  DROP_AT: "2027-01-03T15:00:00-05:00",

  // Creator program: applications stay open and are answered in monthly batches.
  // CREATOR_BATCH_AT is the end of the day the next replies go out: January 3, 2027 (so midnight EST going into
  // January 4). The date wording is in creators.html: change it there too. Once this passes, the page stops naming
  // a date and just says "once a month" until both are updated.
  CREATOR_BATCH_AT: "2027-01-04T00:00:00-05:00",

  // Leave empty to keep applications open. Put a date here to bring back a hard deadline: /creators counts down
  // to it, then stops taking applications and says they are closed.
  CREATOR_CLOSE_AT: "",

  INSTAGRAM_URL: "https://www.instagram.com/minimaruclothing/",
};
