import { useNavigate } from 'react-router-dom'

export default function Home() {
  const navigate = useNavigate()

  return (
    <div
      className="min-h-screen bg-cover bg-center relative flex items-center justify-center"
      style={{
        backgroundImage:
          "url('./assets/bg_home.png')",
      }}
    >
      <div className="absolute inset-0 bg-black bg-opacity-70"></div>

      <div className="absolute top-0 w-full flex justify-between items-center p-6 z-10">
        <h2 className="text-2xl font-bold text-white">🏥 HMS</h2>

        <div className="space-x-4">
          <button
            onClick={() => navigate('/login')}
            className="bg-transparent border-2 border-cyan-400 text-white font-semibold py-2 px-6 rounded-lg hover:bg-cyan-500 transition duration-200"
          >
            Login
          </button>

          <button
            onClick={() => navigate('/register')}
            className="bg-cyan-500 hover:bg-cyan-600 text-white font-semibold py-2 px-6 rounded-lg transition duration-200"
          >
            Register
          </button>
        </div>
      </div>

      <div className="relative z-10 text-center px-6">
        <h1 className="text-5xl font-bold text-white mb-4">
          🏥 Hospital Management System
        </h1>

        <p className="text-xl text-gray-200 mb-8">
          Full-stack healthcare management platform
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 text-white border border-white/20">
            <div className="text-4xl mb-2">🔐</div>
            <h3 className="text-xl font-semibold mb-2">Authentication</h3>
            <p className="text-gray-300">Secure JWT-based login</p>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 text-white border border-white/20">
            <div className="text-4xl mb-2">👥</div>
            <h3 className="text-xl font-semibold mb-2">Patient Management</h3>
            <p className="text-gray-300">Complete patient records</p>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 text-white border border-white/20">
            <div className="text-4xl mb-2">📅</div>
            <h3 className="text-xl font-semibold mb-2">Appointments</h3>
            <p className="text-gray-300">Schedule & manage visits</p>
          </div>
        </div>

        <div className="mt-12">
          <button
            onClick={() => navigate('/register')}
            className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-8 rounded-lg transition duration-200 shadow-lg"
          >
            Get Started
          </button>
        </div>

        <div className="mt-12 text-gray-300 text-sm">
          <p>
            Backend:{' '}
            <span className="text-green-400">
              ✅ Running on http://localhost:5000
            </span>
          </p>

          <p>
            Frontend:{' '}
            <span className="text-green-400">
              ✅ Running on http://localhost:5173
            </span>
          </p>

          <p>
            Database:{' '}
            <span className="text-green-400">
              ✅ Connected to MongoDB Atlas
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}