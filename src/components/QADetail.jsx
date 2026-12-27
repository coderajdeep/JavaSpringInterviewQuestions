import { FieldText, inlineCode } from '../lib/format.jsx'
import { difficultyBucket } from '../data/collections.js'

export function DifficultyPill({ value }) {
  const bucket = difficultyBucket(value)
  const cls = 'diff-' + bucket.replace('-', '')
  return <span className={`pill ${cls}`}>{value || bucket}</span>
}

function Field({ label, icon, children }) {
  return (
    <div className="qa-field">
      <div className="qa-label">
        {icon} {label}
      </div>
      {children}
    </div>
  )
}

// Full detail for a Q&A-template item.
function QAContent({ item }) {
  return (
    <>
      {item.question && (
        <Field label="The question" icon="❓">
          <p className="qa-body" style={{ fontStyle: 'italic' }}>{inlineCode(item.question)}</p>
        </Field>
      )}
      {item.answer30 && (
        <div className="qa-field">
          <div className="qa-answer">
            <div className="qa-label">⚡ 30-second answer</div>
            <FieldText text={item.answer30} />
          </div>
        </div>
      )}
      {item.steps && (
        <Field label="Step-by-step (say this out loud)" icon="🧠">
          <FieldText text={item.steps} kind="steps" />
        </Field>
      )}
      {item.edgeCases && (
        <div className="qa-field">
          <div className="callout warn">
            <div className="qa-label">🔎 Edge cases to mention</div>
            <FieldText text={item.edgeCases} kind="bullets" />
          </div>
        </div>
      )}
      {item.whatNotToSay && (
        <div className="qa-field">
          <div className="callout bad">
            <div className="qa-label">🚫 What NOT to say</div>
            <FieldText text={item.whatNotToSay} kind="bullets" />
          </div>
        </div>
      )}
      {item.followUp && (
        <div className="qa-field">
          <div className="callout good">
            <div className="qa-label">↪️ Likely follow-up</div>
            <FieldText text={item.followUp} />
          </div>
        </div>
      )}
    </>
  )
}

// Full detail for a scenario-template item.
function ScenarioContent({ item }) {
  return (
    <>
      {item.code && (
        <Field label="The code" icon="💻">
          <pre className="code">{item.code}</pre>
        </Field>
      )}
      {item.interviewerPrompt && (
        <div className="qa-field">
          <div className="qa-answer">
            <div className="qa-label">🗣️ The interviewer's prompt</div>
            <FieldText text={item.interviewerPrompt} />
          </div>
        </div>
      )}
      {item.thinkingOutLoud && (
        <Field label="Thinking out loud" icon="🧠">
          <FieldText text={item.thinkingOutLoud} kind="steps" />
        </Field>
      )}
      {item.actualBug && (
        <div className="qa-field">
          <div className="callout bad">
            <div className="qa-label">🐞 The actual bug</div>
            <FieldText text={item.actualBug} />
          </div>
        </div>
      )}
      {item.fix && (
        <div className="qa-field">
          <div className="callout good">
            <div className="qa-label">🛠️ The fix</div>
            <FieldText text={item.fix} kind="bullets" />
          </div>
        </div>
      )}
      {item.edgeCases && (
        <div className="qa-field">
          <div className="callout warn">
            <div className="qa-label">🔎 Edge cases</div>
            <FieldText text={item.edgeCases} kind="bullets" />
          </div>
        </div>
      )}
      {item.whatNotToSay && (
        <div className="qa-field">
          <div className="callout bad">
            <div className="qa-label">🚫 What NOT to say</div>
            <FieldText text={item.whatNotToSay} kind="bullets" />
          </div>
        </div>
      )}
      {item.followUp && (
        <div className="qa-field">
          <div className="callout good">
            <div className="qa-label">↪️ Likely follow-up</div>
            <FieldText text={item.followUp} />
          </div>
        </div>
      )}
    </>
  )
}

export default function QADetail({ item, template }) {
  if (!item) return null
  return template === 'scenario' ? <ScenarioContent item={item} /> : <QAContent item={item} />
}
