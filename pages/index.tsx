import dynamic from 'next/dynamic';

const Appeals = dynamic(() => import('../Appeals'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
      <div className="text-center">
        <div className="text-xl font-semibold mb-2">Loading Appeals Planner...</div>
        <div className="text-slate-400">Please wait while we prepare your calculator</div>
      </div>
    </div>
  )
});

export default function Home() {
  return <Appeals />
}