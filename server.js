
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3001;

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json");
  next();
});

// ADDON MANIFEST
app.get("/manifest.json", (req, res) => {
  res.json({
    id: "com.nuviostream.addon",
    version: "1.0.0",
    name: "NuvioStream",
    description: "Movie and TV playback integration",
    types: ["movie", "series"],
    resources: ["stream"],
    catalogs: []
  });
});

// MOVIE PLAYBACK
app.get(/^\/stream\/movie\/([^/]+)\.json$/, (req, res) => {
  const id = req.params[0];

  console.log("Movie request:", id);

  if (!/^(tt\d+|\d+)$/.test(id)) {
    return res.json({ streams: [] });
  }

  const embedUrl =
    `https://vidsrc.mov/embed/movie/${encodeURIComponent(id)}`;

  res.json({
    streams: [
      {
        name: "NuvioStream",
        title: "Open provider player",
        externalUrl: embedUrl
      }
    ]
  });
});

// TV EPISODE PLAYBACK
app.get(/^\/stream\/series\/([^/]+)\.json$/, (req, res) => {
  const videoId = decodeURIComponent(req.params[0]);

  console.log("TV request:", videoId);

  const match = videoId.match(
    /^(tt\d+|\d+):(\d+):(\d+)$/
  );

  if (!match) {
    return res.json({ streams: [] });
  }

  const [, id, season, episode] = match;

  const embedUrl =
    `https://vidsrc.mov/embed/tv/${encodeURIComponent(id)}/${season}/${episode}`;

  res.json({
    streams: [
      {
        name: "NuvioStream",
        title: `Open Season ${season}, Episode ${episode}`,
        externalUrl: embedUrl
      }
    ]
  });
});

// HEALTH CHECK
app.get("/", (req, res) => {
  res.json({
    status: "online",
    addon: "NuvioStream"
  });
});

app.listen(PORT, () => {
  console.log("--------------------------------");
  console.log("NuvioStream is running!");
  console.log(`Local address: http://localhost:${PORT}`);
  console.log("--------------------------------");
});
