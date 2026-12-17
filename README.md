# Souq — Full-Stack Multi-Role E-Commerce Platform

A full-stack e-commerce web application built with **Next.js**, **Tailwind CSS**, **Axios**, **Node.js**, **Express**, and **MongoDB (Mongoose)**, supporting **Customer**, **Seller**, and **Admin** roles with real-time stock checks and atomic checkout transactions.

## Live Demo & Links

- **Live Frontend (Vercel):** https://souq-fullstack-23dr.vercel.app/
- **Backend API (Vercel):** https://souq-fullstack-zk8l.vercel.app/

## Tech Stack

- **Frontend:** Next.js (App Router), React, Tailwind CSS, Axios
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `morgan`
- **Database & Deployment:** MongoDB Atlas, Mongoose (with MongoDB Transactions), Vercel Serverless

## Key Features

- **Role-Based Access Control (RBAC):** Distinct workflows and route/endpoint protection (`protect` & `authorize` middleware) for **Customers**, **Sellers**, and **Admins**.
- **Product Catalog & Filtering:** Browse products, search by title, filter by category, and view product stock and details.
- **Shopping Cart:** Add items with stock validation, update quantities, and remove items.
- **Atomic Order Checkout:** Uses MongoDB sessions and transactions (`startTransaction`) to validate and decrement product stock, create the order, and clear the cart safely.
- **Admin & Seller Management:** Create/delete categories, manage order statuses, and create/update/delete products.

## Demo Accounts (Optional)

> Replace the credentials below with your actual seeded test accounts if you want reviewers to test immediately:

- **Customer:** `customer@souq.com` / `Password123!`
- **Seller:** `seller@souq.com` / `Password123!`
- **Admin:** `admin@souq.com` / `Password123!`

## Future Improvements

- Integrate cloud object storage (such as Cloudinary) for persistent image uploads in production.
- Add payment gateway integration and order cancellation/status transition rules.
