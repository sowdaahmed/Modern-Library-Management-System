// src/components/Navbar.jsx
import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, BookOpen, ChevronDown, User } from "lucide-react";

export default function Navbar({ user }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const location = useLocation();

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsOpen(false);
    setActiveDropdown(null);
  }, [location]);

  const toggleMenu = () => setIsOpen(!isOpen);
  
  const toggleDropdown = (dropdown) => {
    setActiveDropdown(activeDropdown === dropdown ? null : dropdown);
  };

  const isActiveLink = (path) => {
    return location.pathname === path ? "text-white bg-blue-700 rounded-md" : "";
  };

  return (
    <nav className={`fixed top-0 left-0 w-full transition-all duration-300 z-50 
      ${isScrolled ? "bg-white shadow-lg py-2" : "bg-gradient-to-r from-blue-800 to-blue-600 py-3"}`}>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo */}
          <Link 
            to="/" 
            className="flex items-center gap-2 text-xl font-bold tracking-tight"
          >
            <div className={`p-2 rounded-lg transition-all duration-300 ${isScrolled ? "bg-blue-100 text-blue-700" : "bg-blue-700 text-white"}`}>
              <BookOpen size={24} />
            </div>
            <span className={`transition-colors duration-300 ${isScrolled ? "text-blue-800" : "text-white"}`}>
              Modern Library
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            <Link 
              to="/" 
              className={`px-3 py-2 text-sm font-medium transition-all duration-200 rounded-md mx-1 ${isScrolled ? "text-gray-700 hover:bg-blue-50 hover:text-blue-700" : "text-blue-100 hover:bg-blue-700 hover:text-white"} ${isActiveLink("/")}`}
            >
              Home
            </Link>
            
            <Link 
              to="/about" 
              className={`px-3 py-2 text-sm font-medium transition-all duration-200 rounded-md mx-1 ${isScrolled ? "text-gray-700 hover:bg-blue-50 hover:text-blue-700" : "text-blue-100 hover:bg-blue-700 hover:text-white"} ${isActiveLink("/about")}`}
            >
              About
            </Link>
            
            <Link 
              to="/members" 
              className={`px-3 py-2 text-sm font-medium transition-all duration-200 rounded-md mx-1 ${isScrolled ? "text-gray-700 hover:bg-blue-50 hover:text-blue-700" : "text-blue-100 hover:bg-blue-700 hover:text-white"} ${isActiveLink("/members")}`}
            >
              Members
            </Link>

            {/* Books Dropdown */}
            <div className="relative">
              <button 
                onClick={() => toggleDropdown('books')}
                className={`px-3 py-2 text-sm font-medium transition-all duration-200 rounded-md mx-1 flex items-center ${isScrolled ? "text-gray-700 hover:bg-blue-50 hover:text-blue-700" : "text-blue-100 hover:bg-blue-700 hover:text-white"} ${(location.pathname === "/books" || location.pathname === "/books/search") ? "text-white bg-blue-700" : ""}`}
              >
                Books <ChevronDown size={16} className={`ml-1 transition-transform ${activeDropdown === 'books' ? 'rotate-180' : ''}`} />
              </button>
              
              {activeDropdown === 'books' && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-100">
                  <Link 
                    to="/books" 
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition-colors duration-150"
                  >
                    Browse Books
                  </Link>
                  <Link 
                    to="/books/search" 
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition-colors duration-150"
                  >
                    Search Books
                  </Link>
                </div>
              )}
            </div>

            {/* Admin Dashboard (only if admin) */}
            {user?.role === "admin" && (
              <Link 
                to="/dashboard" 
                className={`px-3 py-2 text-sm font-medium transition-all duration-200 rounded-md mx-1 ${isScrolled ? "text-gray-700 hover:bg-blue-50 hover:text-blue-700" : "text-blue-100 hover:bg-blue-700 hover:text-white"} ${isActiveLink("/dashboard")}`}
              >
                Dashboard
              </Link>
            )}

            {/* Auth Links */}
            <div className="ml-4 flex items-center space-x-3">
              {!user ? (
                <>
                  <Link 
                    to="/login" 
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${isScrolled ? "text-blue-700 hover:bg-blue-100 border border-blue-700" : "bg-blue-700 text-white hover:bg-blue-800"}`}
                  >
                    Login
                  </Link>
                  <Link 
                    to="/signup" 
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${isScrolled ? "bg-blue-700 text-white hover:bg-blue-800" : "bg-white text-blue-700 hover:bg-blue-50"}`}
                  >
                    Sign Up
                  </Link>
                </>
              ) : (
                <div className="flex items-center">
                  <div className={`flex items-center justify-center h-8 w-8 rounded-full ${isScrolled ? "bg-blue-100 text-blue-700" : "bg-blue-700 text-white"}`}>
                    <User size={16} />
                  </div>
                  <span className={`ml-2 text-sm font-medium ${isScrolled ? "text-gray-700" : "text-white"}`}>
                    {user.name}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMenu}
            className={`md:hidden p-2 rounded-md transition-colors duration-200 ${isScrolled ? "text-blue-700 hover:bg-blue-100" : "text-white hover:bg-blue-700"}`}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden transition-all duration-300 ease-in-out overflow-hidden ${isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}>
        <div className={`px-4 pt-2 pb-4 space-y-1 ${isScrolled ? "bg-white" : "bg-blue-800"}`}>
          <Link 
            to="/" 
            className={`block px-3 py-2 rounded-md text-base font-medium transition-colors duration-150 ${isScrolled ? "text-gray-700 hover:bg-blue-50 hover:text-blue-700" : "text-white hover:bg-blue-700"} ${isActiveLink("/")}`}
          >
            Home
          </Link>
          
          <Link 
            to="/about" 
            className={`block px-3 py-2 rounded-md text-base font-medium transition-colors duration-150 ${isScrolled ? "text-gray-700 hover:bg-blue-50 hover:text-blue-700" : "text-white hover:bg-blue-700"} ${isActiveLink("/about")}`}
          >
            About
          </Link>
          
          <Link 
            to="/members" 
            className={`block px-3 py-2 rounded-md text-base font-medium transition-colors duration-150 ${isScrolled ? "text-gray-700 hover:bg-blue-50 hover:text-blue-700" : "text-white hover:bg-blue-700"} ${isActiveLink("/members")}`}
          >
            Members
          </Link>
          
          <div className="pt-2 pb-1">
            <div className={`px-3 text-xs font-semibold uppercase ${isScrolled ? "text-gray-500" : "text-blue-200"}`}>
              Books
            </div>
            <Link 
              to="/books" 
              className={`block pl-6 pr-3 py-2 rounded-md text-base font-medium transition-colors duration-150 ${isScrolled ? "text-gray-700 hover:bg-blue-50 hover:text-blue-700" : "text-white hover:bg-blue-700"} ${isActiveLink("/books")}`}
            >
              Browse Books
            </Link>
            <Link 
              to="/books/search" 
              className={`block pl-6 pr-3 py-2 rounded-md text-base font-medium transition-colors duration-150 ${isScrolled ? "text-gray-700 hover:bg-blue-50 hover:text-blue-700" : "text-white hover:bg-blue-700"} ${isActiveLink("/books/search")}`}
            >
              Search Books
            </Link>
          </div>

          {user?.role === "admin" && (
            <Link 
              to="/dashboard" 
              className={`block px-3 py-2 rounded-md text-base font-medium transition-colors duration-150 ${isScrolled ? "text-gray-700 hover:bg-blue-50 hover:text-blue-700" : "text-white hover:bg-blue-700"} ${isActiveLink("/dashboard")}`}
            >
              Dashboard
            </Link>
          )}

          <div className="pt-4 border-t border-blue-700">
            {!user ? (
              <div className="flex flex-col space-y-3">
                <Link 
                  to="/login" 
                  className={`w-full text-center px-4 py-2 text-base font-medium rounded-md transition-colors duration-150 ${isScrolled ? "bg-blue-700 text-white hover:bg-blue-800" : "bg-blue-700 text-white hover:bg-blue-600"}`}
                >
                  Login
                </Link>
                <Link 
                  to="/signup" 
                  className={`w-full text-center px-4 py-2 text-base font-medium rounded-md transition-colors duration-150 ${isScrolled ? "bg-white text-blue-700 border border-blue-700 hover:bg-blue-50" : "bg-white text-blue-700 hover:bg-blue-50"}`}
                >
                  Sign Up
                </Link>
              </div>
            ) : (
              <div className={`flex items-center px-3 py-2 rounded-md ${isScrolled ? "bg-blue-50 text-blue-700" : "bg-blue-700 text-white"}`}>
                <div className={`flex items-center justify-center h-8 w-8 rounded-full ${isScrolled ? "bg-blue-700 text-white" : "bg-white text-blue-700"}`}>
                  <User size={16} />
                </div>
                <span className="ml-3 text-base font-medium">
                  Welcome, {user.name}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
