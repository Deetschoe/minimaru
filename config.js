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
  // December 23, 2026 at 3:00 PM EST (-05:00). The date wording itself is in index.html.
  DROP_AT: "2026-12-23T15:00:00-05:00",

  // Creator program: when this round's applications close. The countdown on /creators counts down to it, and once
  // it passes the form stops taking applications and the page says the round is closed.
  // December 16, 2026 at 12:00 AM EST, so applications run through the end of December 15.
  // The wording (deadline, "hear back by") is in creators.html: change it there too for the next round.
  CREATOR_CLOSE_AT: "2026-12-16T00:00:00-05:00",

  INSTAGRAM_URL: "https://www.instagram.com/minimaruclothing/",
};
