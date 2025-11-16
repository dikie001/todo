# Todo List App

A modern, feature-rich todo list application built with React, TypeScript, and Vite. This app allows users to manage tasks efficiently with features like subtasks, priorities, categories, due dates, search, and filtering.

## Features

- **Task Management**: Create, edit, complete, and delete tasks
- **Subtasks**: Break down tasks into smaller, manageable subtasks with progress tracking
- **Priorities**: Assign low, medium, or high priority to tasks
- **Categories**: Organize tasks into custom categories (Work, Personal, Shopping, Health, Learning)
- **Due Dates**: Set and track due dates with overdue indicators
- **Search & Filter**: Search tasks by title or description, filter by category and priority
- **View Modes**: Switch between grid and list views
- **Statistics**: View total, completed, active, and today's tasks at a glance
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Dark Mode Support**: Toggle between light and dark themes (UI ready, implementation pending)

## Tech Stack

### Frontend (Client)
- **React 19** - Modern React with hooks and concurrent features
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Beautiful, accessible UI components built on Radix UI
- **Lucide React** - Modern icon library
- **React Hook Form** - Form handling (integrated via shadcn components)

### Backend (Server)
- **Status**: Not implemented yet
- **Planned**: Node.js/Express or similar for data persistence and API

## Project Structure

```
todo-list/
├── client/                 # Frontend application
│   ├── src/
│   │   ├── components/ui/  # Reusable UI components (shadcn)
│   │   ├── lib/            # Utility functions
│   │   ├── pages/          # Page components
│   │   │   └── TodoApp.tsx # Main todo app component
│   │   ├── App.tsx         # Root app component
│   │   ├── main.tsx        # App entry point
│   │   └── index.css       # Global styles
│   ├── package.json        # Frontend dependencies
│   ├── vite.config.ts      # Vite configuration
│   ├── tsconfig.json       # TypeScript configuration
│   └── README.md           # Client-specific README
├── server/                 # Backend application (empty for now)
└── README.md               # This file
```

## Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- pnpm (recommended) or npm

### Frontend Setup

1. Navigate to the client directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   pnpm install
   # or
   npm install
   ```

3. Start the development server:
   ```bash
   pnpm dev
   # or
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173) in your browser

### Build for Production

```bash
pnpm build
# or
npm run build
```

## Usage

1. **Creating Tasks**: Click the "New Task" button to add a new task with title, description, priority, category, and due date.

2. **Managing Tasks**: Use the checkbox to mark tasks as complete, or use the dropdown menu for more options.

3. **Subtasks**: Click "Manage Subtasks" in the task menu to add, complete, or delete subtasks.

4. **Filtering**: Use the search bar and filter dropdowns to find specific tasks.

5. **Views**: Switch between grid and list views using the toggle buttons.

6. **Statistics**: Monitor your productivity with the stats cards at the top.

## Development

### Available Scripts (Client)

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm preview` - Preview production build
- `pnpm lint` - Run ESLint

### Code Quality

- ESLint for code linting
- TypeScript for type checking
- Prettier for code formatting (configure as needed)

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Make your changes and commit: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a pull request

## Future Enhancements

- Backend API for data persistence
- User authentication and multi-user support
- Task sharing and collaboration
- Calendar view integration
- Notifications and reminders
- Data export/import
- Mobile app (React Native)

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for the beautiful component library
- [Tailwind CSS](https://tailwindcss.com/) for the styling framework
- [Lucide](https://lucide.dev/) for the icons
- [Vite](https://vitejs.dev/) for the build tool
