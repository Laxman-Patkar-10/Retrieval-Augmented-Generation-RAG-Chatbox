import { Documents } from './components/Documents'
import { Chat } from './components/Chat'

export default function App() {

return (
  <div className="min-h-screen bg-page text-ink">
    <div className="mx-auto max-w-5xl p-4">

      {/* Center Highlight Banner */}
      <div className="mb-6 rounded-xl bg-gradient-to-r from-red-600 via-yellow-500 to-green-600 px-6 py-5 text-center shadow-lg">
  <h1 className="text-2xl font-extrabold tracking-wide text-white md:text-3xl">
    Retrieval Augmented Generation Chat
  </h1>
  <p className="mt-2 text-sm font-semibold text-white">
    Intelligent Document Search & AI-Powered Answers
  </p>
</div>

      
<main className="grid items-stretch gap-4 md:grid-cols-3">
  <div className="h-full">
    <Documents />
  </div>

  <div className="h-full md:col-span-2">
    <Chat />
  </div>
</main>


    </div>
  </div>
)
}
