export type CodeLine = {
  id: number;
  html: string;
  indent: number;
  dim: boolean;
};

export const codeTemplates: (() => string)[] = [
  () => `import { useState, useEffect } from 'react'`,
  () => `import { useCallback, useMemo } from 'react'`,
  () => `import { Link, useNavigate } from 'react-router-dom'`,
  () => `import { Button } from "../components/ui/button"`,
  () => `import { motion, AnimatePresence } from "framer-motion"`,
  () => `const [data, setData] = useState<Data[]>([])`,
  () => `const [loading, setLoading] = useState(false)`,
  () => `const [count, setCount] = useState(${rand(99)})`,
  () => `const [score, setScore] = useState(0)`,
  () => `const [lines, setLines] = useState(${rand(50)})`,
  () => `useEffect(() => { fetchData() }, [])`,
  () => `useEffect(() => { const interval = setInterval(tick, 1000) })`,
  () => `const handleClick = useCallback(() => {`, // will add closing later contextually
  () => `  return data.map(item => item.value)`,
  () => `  return filtered.filter(Boolean).length`,
  () => `export default function App() {`,
  () => `export function CodeBackground({ lines }: Props) {`,
  () => `function calculateBonus(level: number) {`,
  () => `const compute = (n: number) => n * ${rand(99)}`,
  () => `const total = items.reduce((a, b) => a + b, ${rand(10)})`,
  () => `if (score > ${rand(1000)}) { levelUp() }`,
  () => `if (loading) return <Spinner />`,
  () => `if (!data || data.length === 0) return null`,
  () => `for (let i = 0; i < ${rand(20)}; i++) { queue.push(i) }`,
  () => `while (attempts < ${rand(5)}) { try { break } catch {} }`,
  () => `type Player = { id: string; name: string; score: number }`,
  () => `type Props = { lines: CodeLine[]; maxLines: number }`,
  () => `interface User { id: string; createdAt: Date }`,
  () => `interface UpgradeConfig { cost: number; level: number }`,
  () => `setScore(prev => prev + ${rand(10)})`,
  () => `setLines(prev => [...prev, newLine])`,
  () => `setCount((c) => c + ${rand(5)})`,
  () => `return { score: ${rand(9999)}, level: ${rand(50)} }`,
  () => `// TODO: fix this bug later lol`,
  () => `// FIXME: optimize this function`,
  () => `// NOTE: this is a temporary solution`,
  () => `// HACK: this should be refactored`,
  () => `// git commit -m "fix: resolve bug #${rand(999)}"`,
  () => `// git push origin main --force`,
  () => `/* eslint-disable-next-line */`,
  () => `console.log("debug:", ${rand(999)})`,
  () => `throw new Error("Not implemented")`,
  () => `await fetch("/api/data").then(res => res.json())`,
  () => `const config = { api: "v${rand(3)}", retries: ${rand(5)} }`,
  () => `class GameEngine { constructor() { this.state = {} } }`,
];

function rand(max: number) {
  return Math.floor(Math.random() * max + 1);
}
