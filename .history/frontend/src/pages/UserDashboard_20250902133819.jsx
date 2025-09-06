import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Book,
  BarChart3,
  LogOut,
} from "lucide-react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext.jsx";

export default function UserDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">📊 Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="text-3xl font-bold text-blue-600 mb-2">5</div>
                <div className="text-gray-600">Books Borrowed</div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="text-3xl font-bold text-green-600 mb-2">12</div>
                <div className="text-gray-600">Books Read</div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="text-3xl font-bold text-purple-600 mb-2">3</div>
                <div className="text-gray-600">Books Due Soon</div>
              </div>
            </div>
            <div className="mt-8 bg-white p-6 rounded-xl shadow-md">
              <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Returned "React Basics" - 2 days ago</span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>Borrowed "Flask API Guide" - 1 week ago</span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <span>Due soon: "SQL Mastery" - 3 days left</span>
                </div>
              </div>
            </div>
          </div>
        );
      case "borrow":
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">📚 Borrow Books</h2>
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="mb-6">
                <input
                  type="text"
                  placeholder="Search for books..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Sample books */}
                {[
                  { title: "React Basics", author: "John Doe", available: true },
                  { title: "Flask API Guide", author: "Jane Smith", available: true },
                  { title: "SQL Mastery", author: "Bob Johnson", available: false },
                  { title: "Python Programming", author: "Alice Brown", available: true },
                  { title: "JavaScript ES6+", author: "Charlie Wilson", available: true },
                  { title: "Database Design", author: "Diana Davis", available: false },
                ].map((book, index) => (
                  <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <h3 className="font-semibold text-lg mb-1">{book.title}</h3>
                    <p className="text-gray-600 mb-3">by {book.author}</p>
                    <button
                      className={`w-full py-2 px-4 rounded-lg font-medium transition-colors ${
                        book.available
                          ? "bg-blue-600 text-white hover:bg-blue-700"
                          : "bg-gray-300 text-gray-500 cursor-not-allowed"
                      }`}
                      disabled={!book.available}
                    >
                      {book.available ? "Borrow" : "Not Available"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case "view":
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">📖 View My Books</h2>
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="p-4 font-semibold text-gray-700">Book Title</th>
                      <th className="p-4 font-semibold text-gray-700">Author</th>
                      <th className="p-4 font-semibold text-gray-700">Borrowed Date</th>
                      <th className="p-4 font-semibold text-gray-700">Due Date</th>
                      <th className="p-4 font-semibold text-gray-700">Status</th>
                      <th className="p-4 font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { title: "React Basics", author: "John Doe", borrowed: "2024-01-15", due: "2024-02-15", status: "Active" },
                      { title: "Flask API Guide", author: "Jane Smith", borrowed: "2024-01-10", due: "2024-02-10", status: "Active" },
                      { title: "SQL Mastery", author: "Bob Johnson", borrowed: "2024-01-05", due: "2024-02-05", status: "Due Soon" },
                    ].map((book, index) => (
                      <tr key={index} className="border-b hover:bg-gray-50">
                        <td className="p-4 font-medium">{book.title}</td>
                        <td className="p-4 text-gray-600">{book.author}</td>
                        <td className="p-4 text-gray-600">{book.borrowed}</td>
                        <td className="p-4 text-gray-600">{book.due}</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            book.status === "Active" 
                              ? "bg-green-100 text-green-800" 
                              : "bg-yellow-100 text-yellow-800"
                          }`}>
                            {book.status}
                          </span>
                        </td>
                        <td className="p-4">
                          <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700">
                            Return
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      case "analytics":
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">📈 Analytics</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="text-lg font-semibold mb-4">Reading Progress</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>This Month</span>
                      <span>3/5 books</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: '60%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>This Year</span>
                      <span>12/20 books</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-green-600 h-2 rounded-full" style={{ width: '60%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="text-lg font-semibold mb-4">Favorite Genres</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Programming</span>
                    <span className="font-semibold">40%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Fiction</span>
                    <span className="font-semibold">30%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Science</span>
                    <span className="font-semibold">20%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>History</span>
                    <span className="font-semibold">10%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return <div className="p-6">Select an option from sidebar</div>;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md hidden md:flex flex-col">
        <div className="p-4 text-xl font-bold border-b">📚 User Dashboard</div>
        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setActiveSection("dashboard")}
            className={`flex items-center w-full p-2 rounded-lg hover:bg-blue-100 ${
              activeSection === "dashboard" ? "bg-blue-200 font-semibold" : ""
            }`}
          >
            <LayoutDashboard className="mr-2 h-5 w-5" /> Dashboard
          </button>
          <button
            onClick={() => setActiveSection("borrow")}
            className={`flex items-center w-full p-2 rounded-lg hover:bg-blue-100 ${
              activeSection === "borrow" ? "bg-blue-200 font-semibold" : ""
            }`}
          >
            <BookOpen className="mr-2 h-5 w-5" /> Borrow Books
          </button>
          <button
            onClick={() => setActiveSection("view")}
            className={`flex items-center w-full p-2 rounded-lg hover:bg-blue-100 ${
              activeSection === "view" ? "bg-blue-200 font-semibold" : ""
            }`}
          >
            <Book className="mr-2 h-5 w-5" /> View Books
          </button>
          <button
            onClick={() => setActiveSection("analytics")}
            className={`flex items-center w-full p-2 rounded-lg hover:bg-blue-100 ${
              activeSection === "analytics" ? "bg-blue-200 font-semibold" : ""
            }`}
          >
            <BarChart3 className="mr-2 h-5 w-5" /> Analytics
          </button>
        </nav>
        <div className="p-4 border-t">
          <button 
            onClick={() => { logout(); navigate("/", { replace: true }); }} 
            className="flex items-center w-full p-2 rounded-lg hover:bg-red-100 text-red-600"
          >
            <LogOut className="mr-2 h-5 w-5" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1">
        {/* Navbar */}
        <div className="sticky top-0 z-10">
          <Navbar />
        </div>

        {/* Page Content */}
        <div className="p-6">{renderContent()}</div>
      </main>
    </div>
  );
}
