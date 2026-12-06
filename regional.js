// Subnational election evidence from outside Australia.
(() => {
  const rows = [];
  function add(sample, metric, k) {
    rows.push({
      ...sample,
      id: sample.id + "-" + metric,
      metric,
      k,
      rate: Math.round((1000 * k) / sample.n) / 10,
    });
  }
  const quebec = {
    country: "Canada",
    jurisdiction: "Québec",
    level: "State / regional",
    kind: "Independent tracker",
    group: "Election term",
    source: "POLTEXT, Université Laval • provincial Polimeter",
    note: "Archived term assessment of the governing party’s election pledges. Only promises rated kept are counted. The archive combines partial and in-progress promises in one other category.",
  };
  add(
    {
      ...quebec,
      id: "qc-marois",
      government: "Parti Québécois, Pauline Marois",
      period: "2012–2014",
      url: "https://www.poltext.org/en/polimeter/marois/",
      n: 113,
    },
    "full",
    27,
  );
  add(
    {
      ...quebec,
      id: "qc-couillard",
      government: "Québec Liberal Party, Philippe Couillard",
      period: "2014–2018",
      url: "https://www.poltext.org/fr/polimetre-couillard/",
      n: 158,
    },
    "full",
    94,
  );

  const local = {
    country: "Kosovo",
    level: "Local",
    kind: "Independent tracker",
    group: "Study sample",
    source: "GAP Institute • municipal election promise monitor",
  };
  const samples = [
    {
      id: "xk-2017",
      jurisdiction: "26 municipalities",
      government: "26 elected mayors, multiple parties",
      period: "2017–2021",
      n: 913,
      full: 467,
      partial: 165,
      url: "https://www.institutigap.org/news/2810",
    },
    {
      id: "xk-2021",
      jurisdiction: "27 municipalities",
      government: "27 elected mayors, multiple parties",
      period: "2021–2025",
      n: 1815,
      full: 918,
      partial: 234,
      url: "https://www.institutigap.org/news/3525",
    },
  ];
  for (const { full, partial, ...sample } of samples) {
    const base = {
      ...local,
      ...sample,
      note: "End-of-term municipal sample. GAP distinguishes fulfilled, partially fulfilled, started and unstarted pledges. This sample appears under two measures. Simple starts are excluded from both.",
    };
    add(base, "full", full);
    add(base, "any", full + partial);
  }
  window.ATLAS_REGIONAL = rows;
})();
