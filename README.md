# ap07engineer.github.io

Portfolio site, built by GitHub Pages (Jekyll) on every push to `main`.

- `index.html`: home page. It lists every published page in `projects/`, in `order`.
- `projects/`: one page per project. The lines between the `---` marks hold its title, summary and home page card.
- `images/<project>/`: photos, plus `project-info.md` notes, which are not published on the site.
- `style.css`: all styling.

To replace a photo, upload a new one under the same name.

## Publishing the wind turbine project
It is hidden until Prof. Ahmed agrees to it. Then:
1. In `projects/wind-turbine.html`, change `published: false` to `published: true`.
2. In `_config.yml`, delete the `images/wind-turbine` line and add `images/wind-turbine/project-info.md` in its place.

## Preview
```
gem install jekyll:3.10.0 webrick
jekyll serve
```
