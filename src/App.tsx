import { useEffect } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";

import { Footer } from "./components/Layouts/Footer";
import { Header } from "./components/Layouts/Header";
import { useTheme } from "./context/ThemeProvider";
import { CreateNotePage } from "./views/CreateNote";
import { DocsPage } from "./views/Docs";
import { LandingPage } from "./views/Landing";
import { NoteDetailsPage } from "./views/Note";
import { NotesPage } from "./views/Notes";
import { QuillEditor } from "./views/TextEditor";

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }

    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
};

const AppShortcuts = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return;

      const key = event.key.toLowerCase();
      if (key === "n") {
        event.preventDefault();
        const next = new CustomEvent("app-new-note", { cancelable: true });
        if (window.dispatchEvent(next)) navigate("/create");
      }

      if (key === "k") {
        event.preventDefault();
        navigate("/notes", { state: { focusSearch: true } });
        window.setTimeout(() => {
          window.dispatchEvent(new Event("focus-notes-search"));
        }, 0);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate]);

  return null;
};

function App() {
  const { theme } = useTheme();

  return (
    <div
      className={`min-h-screen font-sans transition-colors duration-300 ${
        theme === "dark" ? "bg-gray-900" : "bg-gray-50"
      }`}
    >
      <AppShortcuts />
      <ScrollToTop />
      <Header />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/create" element={<CreateNotePage />} />
        <Route path="/editor" element={<QuillEditor />} />
        <Route path="/notes" element={<NotesPage />} />
        <Route path="/editor/:id" element={<QuillEditor />} />
        <Route path="/note/:id" element={<NoteDetailsPage />} />
        <Route path="/docs" element={<DocsPage />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default App;
