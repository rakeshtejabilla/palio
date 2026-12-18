import maths from "../assets/palio/maths.png";
import science from "../assets/palio/science.png";
import chemistry from "../assets/palio/chemistry.png";
import english from "../assets/palio/english-subject.png";
import social from "../assets/palio/social-subject.png";
import hindi from "../assets/palio/hindi-subject.png";
import telugu from "../assets/palio/telugu-subject.png";

/**
 * Returns the subject illustration asset for a given subject name, or null if none matches.
 */
export function getSubjectImage(subjectName) {
  if (!subjectName || typeof subjectName !== "string") return null;
  const lower = subjectName.toLowerCase();
  if (lower.includes("math")) return maths;
  if (lower.includes("chem")) return chemistry;
  if (lower.includes("sci") || lower.includes("bio") || lower.includes("phys")) return science;
  if (lower.includes("eng")) return english;
  if (lower.includes("soc") || lower.includes("hist")) return social;
  if (lower.includes("hindi")) return hindi;
  if (lower.includes("telugu")) return telugu;
  return null;
}
