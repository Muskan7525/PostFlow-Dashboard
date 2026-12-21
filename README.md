# 🚀 PostFlow – LinkedIn Automation Dashboard

PostFlow is a React-based LinkedIn content management and automation dashboard that helps users plan daily topics, manage content ideas, and publish posts to LinkedIn through an n8n automation workflow.

## 🌐 Live Demo

## 📸 Dashboard Preview

![PostFlow Dashboard](screenshots/dashboard.png)

[Open PostFlow Dashboard](https://postflow-app-teal.vercel.app/)

## ✨ Features

- **Dashboard Overview:** Track total days, topics, daily limits, and average topics.
- **30-Day Progress:** Monitor content planning consistency.
- **Daily Topic Management:** Add and organize up to 5 topics per day.
- **Excel/CSV Upload:** Import topics from files.
- **LinkedIn Automation:** Send topics to an n8n workflow for AI-powered post generation and LinkedIn publishing.
- **Topic History:** View, search, edit, and delete saved topics.
- **Excel Export:** Download topic history as an Excel file.
- **Dark/Light Mode:** Switch between themes.
- **Responsive UI:** Designed for desktop and mobile screens.

## 🛠️ Tech Stack

| Technology    | Purpose                       |
| ------------- | ----------------------------- |
| React.js      | Frontend development          |
| Vite          | Development and build tool    |
| JavaScript    | Application logic             |
| CSS           | Styling and responsive design |
| XLSX          | Excel and CSV handling        |
| n8n           | Workflow automation           |
| Google Gemini | AI-powered content generation |
| LinkedIn API  | Publishing LinkedIn posts     |
| Vercel        | Deployment                    |
| Git & GitHub  | Version control               |

## ⚙️ Run Locally

1. Clone the repository:

```bash
git clone https://github.com/Muskan7525/PostFlow-Dashboard.git
```

2. Open the project folder:

```bash
cd PostFlow-Dashboard
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL shown in your terminal.

## 🔄 How It Works

1. Add topics manually or upload an Excel/CSV file.
2. Select the day and save your topics.
3. PostFlow sends the topics to an n8n webhook.
4. n8n processes the topic using Google Gemini.
5. The generated content is sent to LinkedIn for publishing.
6. Track your saved topics in the dashboard.

## 📁 Project Structure

```text
PostFlow-Dashboard/
├── src/
│   ├── components/
│   ├── hooks/
│   ├── utils/
│   ├── App.jsx
│   ├── App.css
│   └── index.css
├── index.html
├── package.json
└── vite.config.js
```

## 🎯 Project Goal

The goal of PostFlow is to simplify LinkedIn content planning and automate the publishing workflow, helping users maintain a consistent professional presence.

## 👩‍💻 Developer

**Muskan Gupta**

- GitHub: [Muskan7525](https://github.com/Muskan7525)
- LinkedIn: [Muskan Gupta](https://www.linkedin.com/in/muskangupta-cse/)

---

⭐ If you find this project useful, feel free to explore it and share your feedback!
