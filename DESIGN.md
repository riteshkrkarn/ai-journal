# Design System — ReflectIQ

ReflectIQ is a calm, daylight-first space for conversational journaling. The visual language uses soft sage surfaces, deep green ink, generous whitespace, and restrained rounded corners. Dark mode translates the same hierarchy into low-glare forest and charcoal surfaces.

## Color and typography

Semantic colors live in `frontend/src/index.css`: `--background` is the main canvas, `--card` holds focused content, `--sidebar` distinguishes navigation, and `--primary` marks actions and active states. The same roles are defined for `.dark`. Public Sans is used for interface text, Bricolage Grotesque for headings, and JetBrains Mono for data and timestamps.

## Surfaces

The landing page pairs a large introductory statement with an interactive, explicitly labeled example conversation. Its lower sections explain the journal, goals, and calendar with simple rows. The journal workspace keeps navigation and context secondary to the message stream, with a distinct composer and suggested prompts. Companion pages use the same semantic palette, form controls, focus treatment, and spacing.

## Interaction and accessibility

Use clear labels, visible keyboard focus, sufficient contrast, and reduced motion support. Preserve existing loading, empty, error, and disabled states. Do not add decorative gradients, glass effects, or emoji to product chrome.
