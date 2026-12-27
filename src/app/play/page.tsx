import Ball from '@/components/Ball'
import React from 'react'
import Honeycomb from './Honeycomb'

export default function page() {
  return (
    <main className="grid flex-1 place-items-center">
        <Ball></Ball>
        <Honeycomb />
    </main>
  )
}
