import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function Home() {
  const [booksCount, setBooksCount] = useState(0);
  const [membersCount, setMembersCount] = useState(0);
  const [borrowedCount, setBorrowedCount] = useState(0);
  const [satisfiedCustomers, setSatisfiedCustomers] = useState(0);

  useEffect(() => {
    // Simulate counting up animation for stats
    const interval = setInterval(() => {
      setBooksCount(prev => (prev < 5000 ? prev + 100 : 5000));
      setMembersCount(prev => (prev < 2500 ? prev + 50 : 2500));
      setBorrowedCount(prev => (prev < 10000 ? prev + 200 : 10000));
      setSatisfiedCustomers(prev => (prev < 200 ? prev + 5 : 200));
    }, 100);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-800 to-blue-600 text-white py-20">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-black opacity-20"></div>
          <div className="absolute top-0 left-0 right-0 h-48 bg-white opacity-5"></div>
          <div className="absolute bottom-0 left-0 right-0 h-48 bg-white opacity-5"></div>
          <div className="absolute inset-0 bg-pattern opacity-10" style={{
            backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")"
          }}></div>
        </div>
        <div className="container mx-auto px-6 relative z-10 flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 mb-10 md:mb-0">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
              Discover Your Next <span className="text-blue-200">Favorite Book</span> in Our Digital Library
            </h1>
            <p className="text-xl mb-8 text-blue-100">
              Access thousands of books, manage your borrowings, and join a community of passionate readers.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/books"
                className="px-8 py-4 bg-white text-blue-900 font-bold rounded-lg shadow-lg hover:bg-blue-50 transition duration-300 text-center"
              >
                Explore Collection
              </Link>
              <Link
                to="/signup"
                className="px-8 py-4 bg-transparent border-2 border-white text-white font-bold rounded-lg shadow-lg hover:bg-white hover:text-blue-900 transition duration-300 text-center"
              >
                Join Now Free
              </Link>
            </div>
          </div>
          <div className="md:w-1/2 flex justify-center">
            <div className="relative w-64 h-80 md:w-80 md:h-96 bg-blue-700 rounded-xl shadow-2xl transform rotate-3">
              <div className="absolute inset-0 bg-blue-800 rounded-xl transform -rotate-6 shadow-lg flex items-center justify-center p-6">
                <div className="text-center">
                  <span className="text-6xl mb-4">📖</span>
                  <h3 className="text-xl font-bold text-white">Digital Library Access</h3>
                  <p className="text-blue-200 mt-2">Anywhere, Anytime</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-blue-50">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
              <div className="text-4xl font-bold text-blue-800 mb-2">{booksCount}+</div>
              <div className="text-blue-600">Books Available</div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
              <div className="text-4xl font-bold text-blue-800 mb-2">{membersCount}+</div>
              <div className="text-blue-600">Active Members</div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
              <div className="text-4xl font-bold text-blue-800 mb-2">{borrowedCount}+</div>
              <div className="text-blue-600">Books Borrowed</div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
              <div className="text-4xl font-bold text-blue-800 mb-2">{satisfiedCustomers}+</div>
              <div className="text-blue-600">Satisfied Readers</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-blue-900 mb-4">Why Choose Our Library System</h2>
            <p className="text-blue-700 max-w-2xl mx-auto">We provide a seamless experience for both readers and library administrators with our modern platform.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-lg border-t-4 border-blue-700 hover:shadow-xl transition">
              <div className="text-4xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-blue-800 mb-3">Advanced Search</h3>
              <p className="text-gray-600">
                Find exactly what you're looking for with our powerful search and filtering system.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-lg border-t-4 border-blue-700 hover:shadow-xl transition">
              <div className="text-4xl mb-4">⏱️</div>
              <h3 className="text-xl font-semibold text-blue-800 mb-3">Easy Borrowing</h3>
              <p className="text-gray-600">
                Borrow and return books with just a few clicks. Get reminders before due dates.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-lg border-t-4 border-blue-700 hover:shadow-xl transition">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-semibold text-blue-800 mb-3">Reading Analytics</h3>
              <p className="text-gray-600">
                Track your reading habits, set goals, and discover personalized recommendations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-blue-900 text-white">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-700 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">1</div>
              <h3 className="text-xl font-semibold mb-2">Sign Up</h3>
              <p className="text-blue-200">Create your free account in just a few seconds</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-700 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">2</div>
              <h3 className="text-xl font-semibold mb-2">Explore</h3>
              <p className="text-blue-200">Browse our extensive collection of books</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-700 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">3</div>
              <h3 className="text-xl font-semibold mb-2">Borrow</h3>
              <p className="text-blue-200">Reserve and borrow books with one click</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-700 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">4</div>
              <h3 className="text-xl font-semibold mb-2">Enjoy</h3>
              <p className="text-blue-200">Read and return when you're finished</p>
            </div>
          </div>
        </div>
      </section>

      {/* Book Categories Section */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-blue-900 mb-12">Popular Categories</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="bg-blue-100 p-6 rounded-lg text-center hover:bg-blue-200 transition cursor-pointer">
              <div className="text-4xl mb-3">📚</div>
              <h3 className="font-semibold text-blue-800">Fiction</h3>
              <p className="text-sm text-blue-600 mt-1">1,240 books</p>
            </div>
            
            <div className="bg-blue-100 p-6 rounded-lg text-center hover:bg-blue-200 transition cursor-pointer">
              <div className="text-4xl mb-3">🔬</div>
              <h3 className="font-semibold text-blue-800">Science</h3>
              <p className="text-sm text-blue-600 mt-1">850 books</p>
            </div>
            
            <div className="bg-blue-100 p-6 rounded-lg text-center hover:bg-blue-200 transition cursor-pointer">
              <div className="text-4xl mb-3">🏛️</div>
              <h3 className="font-semibold text-blue-800">History</h3>
              <p className="text-sm text-blue-600 mt-1">720 books</p>
            </div>
            
            <div className="bg-blue-100 p-6 rounded-lg text-center hover:bg-blue-200 transition cursor-pointer">
              <div className="text-4xl mb-3">🧠</div>
              <h3 className="font-semibold text-blue-800">Psychology</h3>
              <p className="text-sm text-blue-600 mt-1">610 books</p>
            </div>
          </div>
          
          <div className="text-center mt-10">
            <Link to="/categories" className="text-blue-700 font-semibold hover:text-blue-900 transition">
              View All Categories →
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-blue-50">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-blue-900 mb-12">What Our Readers Say</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-blue-700 rounded-full flex items-center justify-center text-white font-bold mr-4">JS</div>
                <div>
                  <h4 className="font-semibold text-blue-800">John Smith</h4>
                  <p className="text-blue-600 text-sm">Avid Reader</p>
                </div>
              </div>
              <p className="text-gray-600">"This library system has transformed how I discover and access books. The recommendation engine is spot on!"</p>
              <div className="flex mt-4">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-blue-700 rounded-full flex items-center justify-center text-white font-bold mr-4">EJ</div>
                <div>
                  <h4 className="font-semibold text-blue-800">Emma Johnson</h4>
                  <p className="text-blue-600 text-sm">Book Club President</p>
                </div>
              </div>
              <p className="text-gray-600">"Managing our book club has never been easier. The borrowing system is intuitive and the analytics help us choose our next reads."</p>
              <div className="flex mt-4">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-blue-700 rounded-full flex items-center justify-center text-white font-bold mr-4">DR</div>
                <div>
                  <h4 className="font-semibold text-blue-800">David Rodriguez</h4>
                  <p className="text-blue-600 text-sm">Librarian</p>
                </div>
              </div>
              <p className="text-gray-600">"As a librarian, this system has cut my administrative work in half. The member management features are exceptional."</p>
              <div className="flex mt-4">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile App Section */}
      <section className="py-16 bg-gradient-to-r from-blue-800 to-blue-600 text-white">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 mb-10 md:mb-0">
            <h2 className="text-3xl font-bold mb-6">Library In Your Pocket</h2>
            <p className="text-xl mb-8 text-blue-100">
              Download our mobile app to access your library anytime, anywhere. Available on iOS and Android.
            </p>
            <div className="flex gap-4">
              <button className="px-6 py-3 bg-white text-blue-900 font-semibold rounded-lg flex items-center">
                <span className="mr-2">📱</span> App Store
              </button>
              <button className="px-6 py-3 bg-white text-blue-900 font-semibold rounded-lg flex items-center">
                <span className="mr-2">🤖</span> Play Store
              </button>
            </div>
          </div>
          <div className="md:w-1/2 flex justify-center">
            <div className="relative">
              <div className="w-48 h-96 bg-gray-800 rounded-3xl border-4 border-gray-700 mx-auto shadow-2xl flex items-center justify-center">
                <div className="text-center p-4">
                  <span className="text-4xl mb-3">📚</span>
                  <h3 className="font-bold text-white">LibraryHub</h3>
                  <p className="text-gray-400 text-sm">Your books on the go</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Events Section */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-blue-900 mb-12">Upcoming Events</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="h-40 bg-blue-700 flex items-center justify-center text-white text-4xl">
                📖
              </div>
              <div className="p-6">
                <div className="text-blue-600 font-semibold">June 15, 2023 • 6:00 PM</div>
                <h3 className="text-xl font-bold text-blue-900 my-2">Author Reading Session</h3>
                <p className="text-gray-600">Join us for an evening with bestselling author Jane Doe reading from her latest novel.</p>
                <button className="mt-4 text-blue-700 font-semibold hover:text-blue-900 transition">Learn More →</button>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="h-40 bg-blue-700 flex items-center justify-center text-white text-4xl">
                🎓
              </div>
              <div className="p-6">
                <div className="text-blue-600 font-semibold">June 22, 2023 • 4:00 PM</div>
                <h3 className="text-xl font-bold text-blue-900 my-2">Research Workshop</h3>
                <p className="text-gray-600">Learn how to effectively use library resources for academic research projects.</p>
                <button className="mt-4 text-blue-700 font-semibold hover:text-blue-900 transition">Learn More →</button>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="h-40 bg-blue-700 flex items-center justify-center text-white text-4xl">
                👪
              </div>
              <div className="p-6">
                <div className="text-blue-600 font-semibold">June 30, 2023 • 10:00 AM</div>
                <h3 className="text-xl font-bold text-blue-900 my-2">Children's Story Hour</h3>
                <p className="text-gray-600">Bring your kids for a fun-filled story session with interactive activities.</p>
                <button className="mt-4 text-blue-700 font-semibold hover:text-blue-900 transition">Learn More →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-blue-50">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="bg-white rounded-2xl p-10 shadow-xl text-center">
            <h2 className="text-2xl font-bold text-blue-900 mb-4">Stay Updated with New Arrivals</h2>
            <p className="mb-6 text-blue-700">Subscribe to our newsletter and get weekly updates about new books, events, and exclusive content.</p>
            
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input 
                type="email" 
                placeholder="Your email address" 
                className="flex-grow px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button className="px-6 py-3 bg-blue-700 text-white font-bold rounded-lg hover:bg-blue-800 transition">
                Subscribe
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-4">We respect your privacy. Unsubscribe at any time.</p>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 bg-gradient-to-r from-blue-900 to-blue-700 text-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Start Your Reading Journey?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto text-blue-100">Join thousands of readers who are already enjoying our digital library services.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/signup"
              className="px-8 py-4 bg-white text-blue-900 font-bold rounded-lg shadow-lg hover:bg-blue-50 transition inline-block"
            >
              Create Your Free Account
            </Link>
            <Link
              to="/about"
              className="px-8 py-4 bg-transparent border-2 border-white text-white font-bold rounded-lg hover:bg-white hover:text-blue-900 transition inline-block"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}