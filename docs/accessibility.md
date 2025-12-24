# ADHD Kryptonite - Accessibility Checklist

## WCAG 2.1 AA

### Perceivable

| Requirement | Status | Notes |
|-------------|--------|-------|
| 1.1.1 Non-text content has alt text | Done | Icons are decorative; images require alt |
| 1.3.1 Info conveyed through semantics | Done | Semantic HTML5 elements |
| 1.3.2 Meaningful sequence | Done | DOM order matches visual order |
| 1.4.1 Color not sole indicator | Done | Icons + labels |
| 1.4.3 Contrast 4.5:1 minimum | Done | High contrast + theme controls |
| 1.4.4 Text resizable to 200% | Done | Typography controls |
| 1.4.10 Reflow at 320px | Done | Responsive layout |
| 1.4.11 Non-text contrast 3:1 | Done | Control outlines and contrast |
| 1.4.12 Text spacing adjustable | Done | Spacing controls |

### Operable

| Requirement | Status | Notes |
|-------------|--------|-------|
| 2.1.1 Keyboard accessible | Done | All controls focusable |
| 2.1.2 No keyboard trap | Done | Escape closes overlays |
| 2.4.1 Skip links | Done | Skip to main content |
| 2.4.3 Focus order logical | Done | Tab order tested |
| 2.4.7 Focus visible | Done | Focus ring on controls |
| 2.5.3 Label in name | Done | ARIA labels match visible labels |

### Understandable

| Requirement | Status | Notes |
|-------------|--------|-------|
| 3.1.1 Page language | Done | `lang` attribute set |
| 3.2.1 On focus predictable | Done | No auto-navigation |
| 3.2.2 On input predictable | Done | Explicit submit actions |
| 3.3.1 Error identification | Done | Clear error messaging |
| 3.3.2 Labels provided | Done | Inputs labeled |

### Robust

| Requirement | Status | Notes |
|-------------|--------|-------|
| 4.1.1 Parsing valid | Done | Valid HTML |
| 4.1.2 Name, role, value | Done | ARIA attributes |
| 4.1.3 Status messages | Done | `aria-live` where needed |

---

## ADHD-Specific Features

| Feature | Purpose |
|---------|---------|
| Bionic Reading | Visual anchors for faster scanning |
| Line Focus | Reduce visual overwhelm |
| Reading Ruler | Track reading position |
| Customizable spacing | Reduce crowding |
| Clean Reader View | Remove distractions |
| Narration with highlight | Multi-sensory engagement |
| Keyboard shortcuts | Reduce friction |
| Saved preferences | Consistency reduces cognitive load |

---

## Reduced Motion Support

- Uses `prefers-reduced-motion` and a manual toggle.
- Transitions are reduced to near-zero duration.

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Space | Play/Pause narration |
| Escape | Stop narration + exit focus modes |
| J / K | Next / Previous paragraph |
| + / - | Adjust speed |
| Ctrl+L | Focus URL bar |
| Ctrl+K | Command palette |
| Ctrl+R | Read selection |
