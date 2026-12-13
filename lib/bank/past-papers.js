// Genuine Pearson Edexcel IAL past paper questions, transcribed with their official mark allocations.
// Each entry is validated in buildBank(): the paper code must match the unit, and point-marked
// questions must carry M/A/B scheme tags that add up to `marks`.
//
// {
//   id: 'PP_WEC11_2023JUN_Q5',          // unique, PP_<paper>_<series>_<question>
//   subject: 'ECONOMICS', unit: 'U1',
//   examSeries: 'Jun 2023', qNumber: '5(b)', marks: 4,
//   format: 'exact',                     // or 'rubric' for extended/essay questions
//   stem: 'Calculate the ...',           // HTML allowed
//   answers: ['12.5'],                   // exact only
//   criteria: [{ code: 'KAA1', text: '...', keywords: ['...'] }], // rubric only
//   scheme: '<strong>M1:</strong> ...<br/><strong>A1:</strong> ...'
// }
export const PAST_PAPER_QUESTIONS = [];
