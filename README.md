# ap07engineer.github.io

Portfolio site, built by GitHub Pages (Jekyll) on every push to `main`.

- `index.html`: home page. It lists every published page in `projects/`, in `order`.
- `projects/`: one page per project. The lines between the `---` marks hold its title, tag, summary and home page card.
- `images/<project>/`: photos, plus `project-info.md` notes, which are not published on the site.
- `_data/experience.yml`: the Experience list.
- `resume.pdf`: the resume linked in the menu.
- `pid-sim.js`: the ball-on-beam simulator on the PID balancer page.
- `style.css`: all styling.
- `_config.yml`: email, LinkedIn and GitHub links.

To replace a photo, upload a new one under the same name.

## Preview
```
gem install jekyll:3.10.0 webrick
jekyll serve
```
