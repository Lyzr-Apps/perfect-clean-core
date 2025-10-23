import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Copy, Loader2, CheckCircle2 } from 'lucide-react'
import parseLLMJson from '@/utils/jsonParser'
import { callAIAgent } from '@/utils/aiAgent'

interface PoemResponse {
  poem: string | null
  style?: string
  line_count?: number
  theme?: string
  success: boolean
  message?: string
}

function App() {
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [poemData, setPoemData] = useState<PoemResponse | null>(null)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setPoemData(null)

    if (!prompt.trim()) {
      setError('Please enter a topic, theme, or feeling')
      return
    }

    setLoading(true)
    try {
      const response = await callAIAgent(prompt, '68fa24c1058210757bf62547')
      const parsed = parseLLMJson(response.response, {
        success: false,
        message: 'Failed to generate poem',
      } as PoemResponse)

      if (parsed.success && parsed.poem) {
        setPoemData(parsed as PoemResponse)
      } else {
        setError(parsed.message || 'Could not generate poem. Please try again.')
        setPoemData(null)
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
      setPoemData(null)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    if (!poemData?.poem) return

    try {
      await navigator.clipboard.writeText(poemData.poem)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('Failed to copy poem')
    }
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-2xl space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-5xl md:text-6xl font-light tracking-tight text-gray-900">
            Poem Creator
          </h1>
          <p className="text-lg text-gray-600 font-light">
            Generate beautiful poetry from your thoughts
          </p>
        </div>

        {/* Input Section */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <Input
              type="text"
              placeholder="Enter a topic, theme, or feeling..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={loading}
              className="h-16 text-base placeholder:text-gray-400 border-gray-200 focus:border-gray-900 focus:ring-0 rounded-lg"
              autoFocus
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white font-medium rounded-lg transition-colors"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </span>
            ) : (
              'Generate Poem'
            )}
          </Button>
        </form>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-center animate-in fade-in duration-300">
            {error}
          </div>
        )}

        {/* Poem Display */}
        {poemData && poemData.success && poemData.poem && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <Card className="bg-gray-50 border-gray-200 rounded-lg p-8 md:p-12">
              <div className="prose prose-sm max-w-none">
                <p className="text-gray-900 text-lg leading-relaxed whitespace-pre-wrap font-light">
                  {poemData.poem}
                </p>
              </div>
            </Card>

            {/* Metadata */}
            {(poemData.theme || poemData.style || poemData.line_count) && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-center">
                {poemData.theme && (
                  <div className="border-l-4 border-gray-900 pl-4 py-2 text-left">
                    <p className="text-xs text-gray-500 uppercase tracking-widest">Theme</p>
                    <p className="text-gray-900 font-medium">{poemData.theme}</p>
                  </div>
                )}
                {poemData.style && (
                  <div className="border-l-4 border-gray-900 pl-4 py-2 text-left">
                    <p className="text-xs text-gray-500 uppercase tracking-widest">Style</p>
                    <p className="text-gray-900 font-medium">{poemData.style}</p>
                  </div>
                )}
                {poemData.line_count && (
                  <div className="border-l-4 border-gray-900 pl-4 py-2 text-left">
                    <p className="text-xs text-gray-500 uppercase tracking-widest">Lines</p>
                    <p className="text-gray-900 font-medium">{poemData.line_count}</p>
                  </div>
                )}
              </div>
            )}

            {/* Copy Button */}
            <Button
              onClick={handleCopy}
              variant="outline"
              className="w-full h-11 border-gray-300 text-gray-900 hover:bg-gray-50 font-medium rounded-lg transition-colors"
            >
              {copied ? (
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Copied to clipboard
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Copy className="w-4 h-4" />
                  Copy to Clipboard
                </span>
              )}
            </Button>
          </div>
        )}

        {/* Empty State */}
        {!poemData && !loading && !error && (
          <div className="text-center py-12 text-gray-400">
            <p className="text-base">Your poem will appear here</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
