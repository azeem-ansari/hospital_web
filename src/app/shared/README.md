# shared

Reusable building blocks with no knowledge of any page. They receive data through `input()`
signals and report through `output()`; they never inject data services.

| Folder        | Holds                                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------------------ |
| `cards/`      | Doctor, speciality, branch, package, testimonial and article cards                                           |
| `directives/` | `appButton`, `appReveal` (fade in on scroll), `appCountUp`                                                   |
| `pipes/`      | `telHref`, `whatsappHref`                                                                                    |
| `ui/`         | Icon, media (photo or brand artwork), carousel, tabs, accordion, map, page hero, section header, empty state |
| `utils/`      | Pure, unit-tested helpers: text, time, symptom matching, validators                                          |

Import with the alias: `import { DoctorCardComponent } from '@shared/cards/doctor-card/doctor-card.component';`
