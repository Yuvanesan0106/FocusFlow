# FocusFlow — Student Task Manager

A responsive, dark-themed task management web app designed for students to organize assignments, projects, exam preparation, and personal tasks.

## Live demo
After enabling GitHub Pages, add your deployed URL here.

## Features
- Create, edit, delete, and complete tasks (CRUD).
- Task categories: Assignment, Project, Exam, and Personal.
- High, medium, and low priority labels.
- Due dates with today and overdue indicators.
- Search tasks by title, description, or category.
- Filter by category, status, due date, and priority.
- Sort by due date, priority, recently added, or title.
- Dashboard statistics and completion progress.
- Browser Local Storage persistence.
- Responsive layout for desktop, tablet, and mobile.
- Keyboard shortcuts: `Ctrl/Cmd + K` to search and `Ctrl/Cmd + N` to create a task.

## Built with
- HTML5
- CSS3 (Grid, Flexbox, responsive media queries)
- Vanilla JavaScript (ES6+)
- Browser Local Storage

## Run locally
1. Download or clone this repository.
2. Open the folder in Visual Studio Code.
3. Open `index.html` in a browser, or use the **Live Server** extension in VS Code.
4. Add tasks. Your tasks are saved in the browser where you created them.

No build tools or backend are required.

## Deploy with GitHub Pages
1. Push the project files to a GitHub repository.
2. Open repository **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then save.
5. Wait for GitHub Pages to publish the site. The URL will appear in the Pages section.

## Project structure
```text
Student-Task-Manager/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Notes
- Data is stored in Local Storage. It does not automatically sync across browsers or devices.
- This is a front-end portfolio project. Do not store sensitive personal information in it.
- Google Fonts are loaded from Google Fonts; a system-font fallback is available if offline.

## Future improvements
- Add user authentication and cloud database sync.
- Add recurring tasks and calendar view.
- Add drag-and-drop task organization.
- Add automated tests and accessibility enhancements.

## License
MIT — feel free to use and modify for learning and portfolio purposes.
