import "./globals.css";
import AppProvider from "../components/AppProvider";
import Shell from "../components/Shell";

export const metadata = { title: "FlowBoard · Workshop C", description: "A project and task manager for the hands-on workshop" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppProvider>
          <Shell>{children}</Shell>
        </AppProvider>
      </body>
    </html>
  );
}
