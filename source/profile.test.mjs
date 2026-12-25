import {test} from 'node:test'
import assert from 'node:assert/strict'
import {summarize} from './data.mjs'
import {render} from './render.mjs'

const repo=(name,extra={})=>({
 name, stargazerCount:1, primaryLanguage:{name:'Python'},
 languages:{edges:[{node:{name:'Python'},size:240},{node:{name:'HTML'},size:80}]}, ...extra
})
const history=[['abcd123','Explore Git & HTML'],['123efgh','Create README']]
function sample(nodes,counts=[0,2,1,0,1,0]){
 const days=counts.map((contributionCount,weekday)=>({date:'2026-01-0'+(1+weekday),weekday,contributionCount}))
 return summarize({
  login:'Example',followers:{totalCount:5},repositories:{nodes},
  contributionsCollection:{totalCommitContributions:3,contributionCalendar:{weeks:[{contributionDays:days}]}}
 })
}
test('No project section for a profile, forks, empty, archived or private repositories',()=>{
 const data=sample([repo('EXAMPLE'),repo('fork',{isFork:true}),repo('secret',{isPrivate:true}),repo('old',{isArchived:true}),repo('empty',{isEmpty:true})])
 assert.equal(data.stars,3)
 const files=render(data,history)
 assert.doesNotMatch(files.get('README.md'),/projects\/|languages-|secret/)
 assert.equal(files.has('art/project-0-dark.svg'),false)
 assert.equal(data.streak,1)
 assert.equal(data.best,2)
 assert.equal(data.contributions,4)
 assert.equal(sample([], [1,0,0]).streak,0)
 assert.equal(sample([], [1,1,2]).streak,3)
})
test('First project shows up with a working URL and actual languages',()=>{
 const data=sample([repo('first_app')])
 const files=render(data,history)
 assert.match(files.get('README.md'),/ls projects\//)
 assert.match(files.get('README.md'),/href="https:\/\/github.com\/Example\/first_app"/)
 for(const t of ['light','dark']){
  assert.match(files.get('art/project-0-'+t+'.svg'),/first_app/)
  assert.match(files.get('art/languages-'+t+'.svg'),/75.0%/)
  assert.match(files.get('art/intro-'+t+'.svg'),/Git &amp; HTML/)
 }
 assert.deepEqual(render(data,history),files)
})
test('Up to four links, languages across all eligible projects, no markup injection',()=>{
 const data=sample(Array.from({length:6},(_,i)=>repo('demo-'+i)))
 assert.equal(data.projects.length,4)
 assert.deepEqual(data.languages,[['Python',1440],['HTML',480]])
 assert.throws(()=>sample([repo('"><script>')]))
 const files=render(data,[['1234567','<script>']])
 assert.doesNotMatch(files.get('art/intro-dark.svg'),/<script>/)
 assert.doesNotMatch(files.get('README.md'),/demo-4/)
})
