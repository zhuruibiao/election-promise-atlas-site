// Frozen counts from the linked public item files, retrieved on 6 December 2026.
// The source uses four statuses: kept, in progress, not yet and broken.
(() => {
  const samples = [
    {
      slug: "brisbane",
      jurisdiction: "Brisbane",
      government: "Lord Mayor Adrian Schrinner (LNP)",
      n: 16,
      k: 9,
      note: "Seven other entries were in progress. The author reconstructed the list from commitments the LNP subsequently identified and acknowledges that this may favour completed promises. Some kept verdicts rely on funding or the council’s own figures.",
    },
    {
      slug: "gold-coast",
      jurisdiction: "Gold Coast",
      government: "Mayor Tom Tate (independent)",
      n: 6,
      k: 1,
      note: "The author identified six campaign commitments. Four were in progress. The sixth, light rail stage four, was rated broken after the state government cancelled it. The evidence for the kept rates pledge concerns minimum general rates for owner-occupiers.",
    },
    {
      slug: "logan",
      jurisdiction: "Logan",
      government: "Mayor Jon Raven (independent)",
      n: 13,
      k: 6,
      note: "The author drew these commitments from Raven’s published mayoral platform. Six other entries were in progress and one was marked not yet. The kept items include a review of flood mapping and a discount on three-year pet registration.",
    },
    {
      slug: "sydney",
      jurisdiction: "City of Sydney",
      government: "Lord Mayor Clover Moore (Clover Moore Independent Team)",
      n: 13,
      k: 0,
      note: "The author selected 13 commitments from Team Clover’s campaign and press coverage. Twelve were in progress and one was marked not yet. None was rated broken. Several require action by the state government or have deadlines later in the term.",
    },
    {
      slug: "wollongong",
      jurisdiction: "Wollongong",
      government: "Lord Mayor Tania Brown (Labor)",
      n: 11,
      k: 1,
      note: "The author selected testable commitments from Brown’s campaign interviews. The kept pledge concerned continued access to a weekly red-bin service. Nine entries were in progress and one was marked not yet.",
    },
    {
      slug: "lake-macquarie",
      jurisdiction: "Lake Macquarie",
      government: "Mayor Adam Shultz (Labor)",
      n: 6,
      k: 1,
      note: "The author identified six pledges in local campaign reporting. The mayor held the promised housing forum in April 2025. The other five, including broad commitments on investment, were rated in progress.",
    },
    {
      slug: "sunshine-coast",
      jurisdiction: "Sunshine Coast",
      government: "Mayor Rosanna Natoli (independent)",
      n: 10,
      k: 0,
      note: "The author drew ten commitments from reporting on Natoli’s campaign. Seven were in progress, two were marked not yet and one was rated broken. The author judged the cost-of-living pledge by changes in rates.",
    },
  ];
  window.ATLAS_AU_CITY_TRACKERS = samples.map(
    ({ slug, jurisdiction, government, n, k, note }) => ({
      id: "au-local-" + slug + "-2024-raw-dec-2026",
      country: "Australia",
      jurisdiction,
      level: "Local",
      government,
      period: "2024 election · tracker retrieved 6 Dec 2026",
      metric: "full",
      rate: Math.round((1000 * k) / n) / 10,
      n,
      k,
      source: "Raw Aus Pol municipal promise tracker",
      url: "https://rawauspol.com/promises/?e=council-" + slug,
      scopeUrl:
        "https://rawauspol.com/promises/data/council-" + slug + "-2024.json",
      scopeLabel: "Tracker entries and verdicts",
      note:
        note +
        " The site states that it supports Labor. This mid-term count credits only entries the author rated kept.",
      kind: "Political commentary",
      group: "Study sample",
    }),
  );
})();
