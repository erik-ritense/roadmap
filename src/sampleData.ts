import type { Roadmap } from './types'

export const sampleRoadmap: Roadmap = [
  {
    id: 'r1',
    title: 'CI/CD pipeline',
    color: 'blue',
    labels: ['Q1', 'Team A'],
    subItems: [
      { id: 's1', title: 'Build on every commit', size: 2, enabled: true },
      { id: 's2', title: 'Automated tests in pipeline', size: 3, enabled: true },
      { id: 's3', title: 'Deploy to staging', size: 3, enabled: true },
    ],
  },
  {
    id: 'r2',
    title: 'Monitoring & alerting',
    color: 'green',
    labels: ['Q2'],
    subItems: [
      { id: 's4', title: 'Metrics dashboard', size: 2, enabled: true },
      { id: 's5', title: 'On-call alerts', size: 4, enabled: true },
    ],
  },
  {
    id: 'r3',
    title: 'Infrastructure as code',
    color: 'orange',
    labels: ['Q1', 'Security'],
    subItems: [
      { id: 's6', title: 'Terraform base modules', size: 5, enabled: true },
      { id: 's7', title: 'Migrate existing servers', size: 5, enabled: false },
      { id: 's8', title: 'Secrets management', size: 3, enabled: true },
    ],
  },
]
