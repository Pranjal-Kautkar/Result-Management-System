# Result Management System (Next.js + Supabase + Clerk)

A modern, high-performance Result Management System migrated from a legacy PHP project. This system allows administrators to manage students, subjects, and results while providing a public portal for students to check their marks.

## 🚀 Features

- **Admin Dashboard**: Comprehensive overview of school metrics.
- **Student Management**: Full CRUD (Create, Read, Update, Delete) for student records.
- **Subject Management**: Manage subjects with customizable **Credits** and Max Marks.
- **Result Management**: Easy-to-use interface for publishing and editing student results.
- **CGPA & SGPA System**: Automated calculation of SGPA and CGPA on a 10-point scale.
- **Academic Reports**: Generate and print consolidated marks sheets for the entire class.
- **Student Portal**: Publicly accessible page for students to check results using their Roll Number.
- **Authentication**: Secure login and registration powered by **Clerk**.
- **Database**: Real-time data storage and security with **Supabase**.
- **Premium UI**: Modern, glassmorphic design using **Tailwind CSS** and **Framer Motion**.
- **Collapsible Sidebar**: Dynamic workspace management.

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/)
- **Authentication**: [Clerk](https://clerk.com/)
- **Database**: [Supabase](https://supabase.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)

## 📦 Installation & Setup

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd result-management-system
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env.local` file in the root directory and add your keys:
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_pub_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Database Setup
1. Go to your [Supabase Dashboard](https://app.supabase.com/).
2. Open the **SQL Editor**.
3. Copy the content of `supabase_schema_v2.sql` from this project and run it.

### 5. Run the development server
```bash
npm run dev
```
The app will be available at `http://localhost:3000`.

## 📂 Project Structure

- `src/app/dashboard`: Admin protected routes.
- `src/app/portal`: Public student lookup page.
- `src/components`: Reusable UI components.
- `src/lib`: Supabase and utility configurations.
- `legacy-php/`: Original PHP codebase for reference.
- `supabase_schema_v2.sql`: Updated database schema and RLS policies.

## 📄 License
This project is licensed under the MIT License.
