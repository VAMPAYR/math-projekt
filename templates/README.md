# Starter templates

Each file is a small, complete example that passes the checks of the site. The site does not load this folder. Copy a file, change the parts marked `CHANGE`, and follow the matching recipe in [the contributor blueprint](../docs/contributor-blueprint.md).

| Template | Shows | Copy it to |
|---|---|---|
| `topic.js` | One topic in an existing course, with every field explained | `js/modules/new_<subject>.js` |
| `module.js` | A new course in the compact style, with item builders | `js/modules/m_<subject>.js` |
| `widget.js` | A 2D figure with a knob, readouts, and goals | The file in `js/widgets/` that fits the subject |
| `lab3d.js` | A 3D lab with its 2D fallback | The file in `js/labs/` that fits the subject |
| `lesson.js` | A card lesson for the topic in `topic.js`. It uses both figures | `js/lessons/<module-id>.js` |
| `provider-adapter.js` | A tutor provider for a server on the learner's computer | `js/tutor/<name>.js` |

Give every copy an id of its own. The ids that start with `template` belong to this folder, and the tests fail when the site uses one.

`node --test tests/templates.test.cjs` loads all six files through the registries and checkers of the site. When it fails after a change elsewhere, the contract changed: update the template in the same pull request.
