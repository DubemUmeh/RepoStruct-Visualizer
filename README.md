# 🌳 RepoStruct Visualizer

> A modern, interactive GitHub repository structure visualizer with authentication and download capabilities.

![Next.js](https://img.shields.io/badge/Next.js-15.1.6-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19.0.0-blue?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

## ✨ Features

- 🔐 **GitHub Authentication** - Sign in with your GitHub account to access private repositories
- 📊 **Interactive Visualization** - Beautiful tree-based visualization of repository structure using ReactFlow
- 📁 **Download Files & Folders** - Download individual files or entire folders as ZIP archives
- 🎨 **Modern Dark Theme** - Sleek silver-green aesthetic with shiny black background
- 📱 **Responsive Design** - Optimized for both desktop and mobile devices
- 🚀 **Fast Performance** - Built with Next.js 15 and React 19
- 🔍 **Repository Search** - Quickly find and visualize any public or private repository
- 📈 **Repository Metadata** - View stars, forks, issues, and other repo statistics
- 🎯 **Smart Repo List** - Browse your own repositories with pagination and search

## 🛠️ Tech Stack

### Core Framework

- **[Next.js 15](https://nextjs.org/)** - React framework with App Router
- **[React 19](https://react.dev/)** - UI library
- **[TypeScript](https://www.typescriptlang.org/)** - Type safety

### Authentication

- **[NextAuth.js v5](https://next-auth.js.org/)** - Authentication with GitHub OAuth

### UI & Styling

- **[Tailwind CSS v4](https://tailwindcss.com/)** - Utility-first CSS framework
- **[Radix UI](https://www.radix-ui.com/)** - Headless UI components
- **[Framer Motion](https://www.framer.com/motion/)** - Animation library
- **[Lucide React](https://lucide.dev/)** - Icon library
- **[Sonner](https://sonner.emilkowal.ski/)** - Toast notifications

### Visualization

- **[ReactFlow](https://reactflow.dev/)** - Interactive node-based visualizations

### Utilities

- **[JSZip](https://stuk.github.io/jszip/)** - Folder download as ZIP

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- A GitHub account
- GitHub OAuth App credentials

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/DubemUmeh/repostruct-visualizer.git
   cd repostruct-visualizer
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env.local` file in the root directory:

   ```env
   AUTH_SECRET=your-generated-secret
   AUTH_GITHUB_ID=your-github-oauth-app-id
   AUTH_GITHUB_SECRET=your-github-oauth-app-secret
   ```

   To generate `AUTH_SECRET`:

   ```bash
   openssl rand -base64 32
   ```

4. **Create a GitHub OAuth App**
   - Go to [GitHub Developer Settings](https://github.com/settings/developers)
   - Click "New OAuth App"
   - Set the following:
     - **Application name**: RepoStruct Visualizer (or your preferred name)
     - **Homepage URL**: `http://localhost:3000`
     - **Authorization callback URL**: `http://localhost:3000/api/auth/callback/github`
   - Copy the **Client ID** to `AUTH_GITHUB_ID`
   - Generate a new **Client Secret** and copy it to `AUTH_GITHUB_SECRET`

5. **Run the development server**

   ```bash
   npm run dev
   ```

6. **Open the app**

   Visit [http://localhost:3000](http://localhost:3000) in your browser

## 📖 Usage

### Visualizing a Repository

1. **Public Repositories**
   - Enter the repository URL or `owner/repo` format in the search bar
   - Click "Visualize" or press Enter
   - Example: `vercel/next.js`

2. **Private Repositories**
   - Click "Sign in with GitHub"
   - Grant permissions to the app
   - You can now visualize your private repositories

### Downloading Files & Folders

- **Desktop**: Hover over any file or folder node to see the download button
- **Mobile**: Click on a node to select it, then click the download button

### Exploring Your Repositories

- Sign in with GitHub
- Below the search bar, you'll see your repositories
- Click any repository to visualize it
- Use "Show More" to load additional repositories
- Use "Collapse" to minimize the list

## 🎨 Color Scheme

The app features a calming **silver-green** theme:

- **Background**: Shiny black with subtle blue tint
- **Accents**: Emerald green for interactive elements
- **Text**: Bright silver for optimal readability
- **File Types**: Color-coded by extension (TypeScript = Teal, JavaScript = Amber, etc.)

## 📁 Project Structure

```
repostruct-visualizer/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/auth/          # NextAuth API routes
│   │   ├── globals.css        # Global styles (dark theme)
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Home page (server component)
│   ├── components/            # React components
│   │   ├── ui/               # Radix UI components
│   │   ├── AuthButton.tsx    # Login/logout button
│   │   ├── HomeClient.tsx    # Main client component
│   │   ├── RepoVisualizer.tsx # Tree visualization
│   │   ├── RepoMetadataSidebar.tsx # Repo stats
│   │   └── UserRepos.tsx     # User repository list
│   └── lib/
│       └── github-api.ts     # GitHub API client
├── .env.local                # Environment variables
└── package.json              # Dependencies
```

## 🔑 Key Features Explained

### GitHub Authentication

Uses NextAuth.js v5 (beta) with GitHub provider to:

- Authenticate users via OAuth
- Access private repositories
- Fetch authenticated user's repository list
- Download private files and folders

### Interactive Visualization

Built with ReactFlow for:

- Node-based tree structure
- Expand/collapse folders
- Pan and zoom controls
- Minimap for navigation
- Custom node styling by file type

### Download Functionality

Leverages GitHub API to:

- Download individual files via blob creation
- Archive folders as ZIP with JSZip
- Support both public and private repos
- Show loading states and toast notifications

## 📦 Build & Deploy

### Build for Production

```bash
npm run build
```

### Start Production Server

```bash
npm start
```

### Deploy to Vercel

1. Push your code to GitHub
2. Import the project to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Update GitHub OAuth callback URL to your Vercel domain
5. Deploy!

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) for the amazing framework
- [ReactFlow](https://reactflow.dev/) for the visualization library
- [Radix UI](https://www.radix-ui.com/) for accessible components
- [GitHub API](https://docs.github.com/en/rest) for repository data
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling
- [Framer Motion](https://www.framer.com/motion/) for smooth animations

---

<div align="center">
Made with ❤️ using Next.js and React
</div>
# RepoStruct-Visualizer
