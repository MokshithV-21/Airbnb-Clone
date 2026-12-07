# Wanderlust – Airbnb Clone

A full-stack accommodation booking web application inspired by Airbnb. Wanderlust allows guests to explore stays, view property details, book accommodations and share reviews. Hosts can create and manage their property listings.

## Features

### Guest features
- User registration and login
- Browse available accommodation listings
- Search and filter stays by category
- View property details, images and location
- Book stays by selecting check-in and check-out dates
- View and cancel eligible bookings
- Add ratings and reviews


### Host features
- Host dashboard
- Create new property listings
- Upload property images
- Edit existing listings
- Delete owned listings
- Manage property information

### Other features
- Role-based access for guests, hosts and admins
- JWT-based authentication
- Responsive user interface
- MongoDB database
- Cloudinary image storage
- OpenStreetMap integration for maps and nearby places

## Application Screenshots

### 1. Home Page
Explore available stays, browse categories and discover accommodation options.

![Wanderlust Home Page](docs/screenshots/home.png)

### 2. Listing Details
View property information, images, prices, reviews and booking options.

![Listing Details](docs/screenshots/listing-details.png)

### 3. Host Dashboard
Hosts can manage their accommodation listings, edit property details and create new stays.

![Host Dashboard](docs/screenshots/host-dashboard.png)


## Technologies Used

**Frontend**
- React.js
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- React Leaflet
- Leaflet
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- Passport JWT
- Joi validation

**External services**
- Cloudinary – image uploads
- OpenStreetMap – map display
- Overpass API – nearby places information

## Project Structure

```text
Wanderlust/
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── app.js
│   ├── middleware.js
│   ├── schema.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── index.css
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Wanderlust
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file in the backend folder and add your local configuration.

Configure your MongoDB connection, port, JWT secret and Cloudinary credentials using the exact environment variable names expected by your backend code.

Start the backend:

```bash
npm run dev
```

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL shown by Vite in your browser. It is commonly:

```text
http://localhost:5173
```

## How to Use

1. Register or log in as a guest.
2. Browse stays and explore the available categories.
3. Open a listing to view its details, map and nearby places.
4. Select your dates and number of guests to make a booking.
5. View your bookings in the guest dashboard.
6. Log in with a host account to create and manage listings through the host dashboard.

## Contributing

Contributions and suggestions are welcome. You can fork this repository, create a branch, make your changes and submit a pull request.



## Acknowledgements

- Inspired by Airbnb
- OpenStreetMap
- Overpass API
- Cloudinary

---

**Designed & Developed by Mokshith**

Contact: mokshith2109@gmail.com
