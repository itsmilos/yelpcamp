🏕️ YelpCamp

A campground review app from Colt Steele's Web Dev Bootcamp — browse campgrounds, leave reviews, and manage listings. Classic server-rendered Express app, no frontend framework needed.

📦 Stack


Express
EJS (templating)
Mongoose + MongoDB
Bootstrap
HTML/CSS


✨ Quick start

bashnpm install
npm run dev

You'll need a .env with your MongoDB URI (and any API keys for maps/image uploads if you're using them) before it'll run.

🗺️ Features


Browse campgrounds — full list with details for each spot
Leave reviews — rate and comment on campgrounds
CRUD — create, edit, and delete campground listings
Auth — users sign up, log in, and can only edit/delete their own listings and reviews
Flash messages — feedback on actions (created, deleted, errors, etc.)


🤖 How it works

Everything is server-rendered — routes hit Express controllers, which query MongoDB through Mongoose and render EJS templates with the result. Partials keep the navbar, footer, and flash messages consistent across pages without repeating markup. Authorization middleware checks that a user owns a campground or review before letting them edit or delete it, redirecting with a flash message if they don't. Bootstrap handles the responsive layout and components (cards, forms, navbar) so the styling stays clean without writing a ton of custom CSS.

📁 Project structure

models/                  # Mongoose schemas (Campground, Review, User)
routes/                  # Express route definitions
controllers/              # Route handler logic
views/
  campgrounds/            # Campground pages (index, show, new, edit)
  partials/               # Navbar, footer, flash messages
  layouts/                # Boilerplate layout
public/
  css/                    # Custom styles on top of Bootstrap
  js/                      # Client-side scripts (validation, etc.)
middleware.js             # Auth + validation checks
app.js                    # App entry point

👤 Author

Milos Lazendic — github.com/itsmilos
