import React from "react";

export default function About() {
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
        <div className="container mx-auto px-6 relative z-10 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">About LibraryHub Now</h1>
          <p className="text-xl max-w-3xl mx-auto text-blue-100">
            Modern Library Management System designed to make borrowing, tracking, 
            and managing books easier for libraries and readers alike.
          </p>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="bg-white p-8 rounded-xl shadow-lg border-l-4 border-blue-700">
              <div className="text-4xl mb-4">🎯</div>
              <h2 className="text-2xl font-bold text-blue-800 mb-4">Our Mission</h2>
              <p className="text-gray-700 text-lg">
                To empower libraries and readers by providing a simple, innovative, 
                and efficient system to improve book management and borrowing processes. 
                We believe in making knowledge accessible to everyone through technology.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-lg border-l-4 border-blue-700">
              <div className="text-4xl mb-4">🔭</div>
              <h2 className="text-2xl font-bold text-blue-800 mb-4">Our Vision</h2>
              <p className="text-gray-700 text-lg">
                We envision a world where libraries are digitally connected, making 
                knowledge more accessible, and ensuring that learning opportunities 
                are available to everyone, regardless of their location or background.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16 bg-blue-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-blue-900">Our Story</h2>
            <div className="w-20 h-1 bg-blue-700 mx-auto mt-4"></div>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="bg-white p-8 rounded-xl shadow-md">
              <p className="text-gray-700 text-lg mb-6">
                LibraryHub was founded in 2018 by a team of passionate librarians and 
                software developers who recognized the need for modern library management 
                solutions. We noticed that many libraries were still using outdated systems 
                that made it difficult for patrons to discover and access materials.
              </p>
              
              <p className="text-gray-700 text-lg mb-6">
                What started as a small project to help local libraries has grown into 
                a comprehensive platform serving institutions across the country. Today, 
                we partner with public libraries, academic institutions, and special 
                collections to provide cutting-edge technology solutions.
              </p>
              
              <p className="text-gray-700 text-lg">
                Our team continues to grow, but our core mission remains the same: to 
                connect people with knowledge through innovative technology that serves 
                both librarians and readers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-blue-900">Our Values</h2>
            <p className="text-blue-700 max-w-2xl mx-auto mt-4">These principles guide everything we do at LibraryHub</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-md text-center hover:shadow-lg transition">
              <div className="text-4xl mb-4">🌱</div>
              <h3 className="text-xl font-semibold text-blue-800 mb-3">Innovation</h3>
              <p className="text-gray-600">
                We continuously seek new ways to improve library experiences through technology.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md text-center hover:shadow-lg transition">
              <div className="text-4xl mb-4">🤝</div>
              <h3 className="text-xl font-semibold text-blue-800 mb-3">Collaboration</h3>
              <p className="text-gray-600">
                We work closely with libraries to develop solutions that meet their unique needs.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md text-center hover:shadow-lg transition">
              <div className="text-4xl mb-4">🔓</div>
              <h3 className="text-xl font-semibold text-blue-800 mb-3">Accessibility</h3>
              <p className="text-gray-600">
                We believe knowledge should be available to everyone, regardless of background.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 bg-blue-900 text-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">Meet Our Team</h2>
            <p className="text-blue-200 max-w-2xl mx-auto mt-4">
              The passionate people behind LibraryHub who work tirelessly to improve your library experience
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-blue-800 p-6 rounded-lg text-center">
              <div className="w-24 h-24 bg-blue-700 rounded-full mx-auto mb-4 flex items-center justify-center text-2xl font-bold">SD</div>
              <h3 className="text-xl font-semibold mb-1">Sarah Davis</h3>
              <p className="text-blue-200 mb-4">Founder & CEO</p>
              <p className="text-blue-100 text-sm">
                Former librarian with 15+ years of experience in public library systems.
              </p>
            </div>
            
            <div className="bg-blue-800 p-6 rounded-lg text-center">
              <div className="w-24 h-24 bg-blue-700 rounded-full mx-auto mb-4 flex items-center justify-center text-2xl font-bold">MJ</div>
              <h3 className="text-xl font-semibold mb-1">Michael Johnson</h3>
              <p className="text-blue-200 mb-4">CTO</p>
              <p className="text-blue-100 text-sm">
                Software engineer passionate about creating accessible educational technology.
              </p>
            </div>
            
            <div className="bg-blue-800 p-6 rounded-lg text-center">
              <div className="w-24 h-24 bg-blue-700 rounded-full mx-auto mb-4 flex items-center justify-center text-2xl font-bold">EP</div>
              <h3 className="text-xl font-semibold mb-1">Emma Patel</h3>
              <p className="text-blue-200 mb-4">Head of Design</p>
              <p className="text-blue-100 text-sm">
                UX designer focused on creating intuitive experiences for library patrons.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Milestones Section */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-blue-900">Our Journey</h2>
            <p className="text-blue-700 max-w-2xl mx-auto mt-4">Key milestones in our growth and development</p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-blue-200"></div>
              
              {/* Timeline items */}
              <div className="mb-12 relative">
                <div className="flex flex-col md:flex-row items-center">
                  <div className="md:w-1/2 md:pr-12 md:text-right mb-4 md:mb-0">
                    <h3 className="text-xl font-semibold text-blue-800">2018</h3>
                    <p className="text-gray-600">LibraryHub founded</p>
                  </div>
                  <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-blue-700 rounded-full"></div>
                  <div className="md:w-1/2 md:pl-12">
                    <p className="text-gray-700">Launched with our first library partner</p>
                  </div>
                </div>
              </div>
              
              <div className="mb-12 relative">
                <div className="flex flex-col md:flex-row items-center">
                  <div className="md:w-1/2 md:pr-12 md:text-right mb-4 md:mb-0">
                    <h3 className="text-xl font-semibold text-blue-800">2019</h3>
                    <p className="text-gray-600">Mobile App Launch</p>
                  </div>
                  <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-blue-700 rounded-full"></div>
                  <div className="md:w-1/2 md:pl-12">
                    <p className="text-gray-700">Released our iOS and Android applications</p>
                  </div>
                </div>
              </div>
              
              <div className="mb-12 relative">
                <div className="flex flex-col md:flex-row items-center">
                  <div className="md:w-1/2 md:pr-12 md:text-right mb-4 md:mb-0">
                    <h3 className="text-xl font-semibold text-blue-800">2020</h3>
                    <p className="text-gray-600">100+ Libraries</p>
                  </div>
                  <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-blue-700 rounded-full"></div>
                  <div className="md:w-1/2 md:pl-12">
                    <p className="text-gray-700">Reached milestone of 100 library partners</p>
                  </div>
                </div>
              </div>
              
              <div className="relative">
                <div className="flex flex-col md:flex-row items-center">
                  <div className="md:w-1/2 md:pr-12 md:text-right mb-4 md:mb-0">
                    <h3 className="text-xl font-semibold text-blue-800">2023</h3>
                    <p className="text-gray-600">Platform 2.0</p>
                  </div>
                  <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-blue-700 rounded-full"></div>
                  <div className="md:w-1/2 md:pl-12">
                    <p className="text-gray-700">Launched completely redesigned platform with AI recommendations</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section className="py-16 bg-blue-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-blue-900">Our Partners</h2>
            <p className="text-blue-700 max-w-2xl mx-auto mt-4">
              We're proud to work with libraries and educational institutions across the country
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-md flex items-center justify-center h-24">
              <span className="text-blue-800 font-bold text-xl">City Library</span>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md flex items-center justify-center h-24">
              <span className="text-blue-800 font-bold text-xl">University</span>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md flex items-center justify-center h-24">
              <span className="text-blue-800 font-bold text-xl">Read Foundation</span>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md flex items-center justify-center h-24">
              <span className="text-blue-800 font-bold text-xl">School District</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-800 to-blue-600 text-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-6">Join Our Story</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto text-blue-100">
            Whether you're a library looking to modernize or a reader wanting better access to books, 
            we'd love to have you join our community.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-4 bg-white text-blue-900 font-bold rounded-lg shadow-lg hover:bg-blue-50 transition">
              Contact Us
            </button>
            <button className="px-8 py-4 bg-transparent border-2 border-white text-white font-bold rounded-lg hover:bg-white hover:text-blue-900 transition">
              View Demo
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}