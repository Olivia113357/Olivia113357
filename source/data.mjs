import {execFileSync} from 'node:child_process'

const query = `query Profile($login:String!, $after:String) {
  user(login:$login) {
    login
    followers { totalCount }
    contributionsCollection {
      totalCommitContributions
      contributionCalendar {
        weeks { contributionDays { date contributionCount weekday } }
      }
    }
    repositories(first:50, after:$after, privacy:PUBLIC, ownerAffiliations:[OWNER],
                 isFork:false, orderBy:{field:PUSHED_AT,direction:DESC}) {
      pageInfo {hasNextPage endCursor}
      nodes {
        name isPrivate isFork isArchived isEmpty stargazerCount
        primaryLanguage { name }
        languages(first:100,orderBy:{field:SIZE,direction:DESC}) {
          edges { size node { name } }
        }
      }
    }
  }
}`

export function loadUser(login) {
  let after, user
  do {
    const args = ['api','graphql','-f','query='+query,'-f','login='+login]
    if (after) args.push('-f','after='+after)
    const result = JSON.parse(execFileSync('gh',args,{encoding:'utf8',maxBuffer:8*1024*1024}))
    if (result.errors || !result.data?.user) throw Error('Could not read public profile')
    const page = result.data.user
    if (!user) user = page
    else user.repositories.nodes.push(...page.repositories.nodes)
    const info = page.repositories.pageInfo
    after = info.hasNextPage && info.endCursor
  } while(after)
  return user
}

export function summarize(user) {
  const {login, followers, contributionsCollection:activity} = user
  const repos = user.repositories.nodes.filter(r=>!r.isPrivate && !r.isFork)
  const projects = repos.filter(r=>!r.isArchived && !r.isEmpty && r.name.toLowerCase()!==login.toLowerCase())
  const bytes = new Map()
  for (const r of projects) {
    if (!/^[a-zA-Z0-9_.-]+$/.test(r.name)) throw Error('Invalid repository name')
    for (const {node,size} of r.languages.edges) {
      if (size>0) bytes.set(node.name,(bytes.get(node.name)||0)+size)
    }
  }
  const languages = [...bytes].sort((a,b)=>b[1]-a[1] || a[0].localeCompare(b[0]))
  const weeks = activity.contributionCalendar.weeks.map(w=>w.contributionDays)
  const days = weeks.flat()
  if (!days.length || days.some(d=>!Number.isInteger(d.contributionCount))) throw Error('Missing calendar')
  let active = 0, best = 0
  for (const d of days) {
    active = d.contributionCount ? active+1 : 0
    best = Math.max(best,active)
  }
  // Allow today to remain open until midnight.
  let streak = 0
  for (let i=days.length-(days.at(-1).contributionCount?1:2);i>=0 && days[i].contributionCount;i--) streak++
  return {
    login, projects:projects.slice(0,4), languages, weeks, best, streak,
    followers:followers.totalCount, stars:repos.reduce((sum,r)=>sum+r.stargazerCount,0),
    commits:activity.totalCommitContributions,
    contributions:days.reduce((sum,d)=>sum+d.contributionCount,0)
  }
}
