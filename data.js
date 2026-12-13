// Site config + gallery content. Add new pictures to GALLERY and they show up automatically.
window.SITE = {
  ca: "28XczUtv3RQzVoK55Vnhyceg9URVpTAeqz9RjUfmpump",
  x: "https://x.com/thumbsupdotfun",
  tiktok: "https://www.tiktok.com/@thumbsuponsol",
  pfp: "assets/pfp.jpg",
};

// Channels. A channel only shows up in a tab when it has pictures there.
window.CATEGORIES = [
  { id: "classic", label: "Classic" },
  { id: "mood", label: "Mood" },
  { id: "trenches", label: "Trenches" },
  { id: "lockin", label: "Lock in" },
  { id: "community", label: "Community" }, // everything people upload lands here
];

// tab: "pfps" | "memes"   ·   cat: an id from CATEGORIES
window.GALLERY = [
  { tab: "pfps", cat: "classic", title: "the original", src: "assets/pfp.jpg" },
  { tab: "pfps", cat: "classic", title: "thumbs up", src: "assets/thumbs-up.jpg" },
  { tab: "memes", cat: "classic", title: "thumbs up", src: "assets/classic.jpg" },
  { tab: "memes", cat: "trenches", title: "welcome to the trenches", src: "assets/trenches.jpg" },
  { tab: "memes", cat: "lockin", title: "lock in", src: "assets/lock-in.jpg" },
  { tab: "memes", cat: "mood", title: "mood.", src: "assets/mood.jpg" },
];

// Little notes from dad shown in the bottom bar.
window.DAD_QUOTES = [
  "proud of you champ 👍", "looks good to me 👍", "sounds good 👍", "nice one 👍",
  "you got this 👍", "love you too 👍", "good job today 👍", "keep going 👍",
];
