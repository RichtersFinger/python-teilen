# teilen

A simple no-dependencies application to share data via http with a Python [webcan](https://github.com/RichtersFinger/webcan) backend and plain HTML/CSS/JavaScript frontend.

Share the contents of a local directory with a single command over the network.

It features
* a lightweight and responsive (desktop and mobile) web interface,
* downloads for entire directories/multi-file selections as ZIP-files,
* (optional) file upload, and
* a simple authentication-scheme.

See the [demo-gallery](https://github.com/RichtersFinger/python-teilen/blob/main/gallery/gallery.md) for some impressions.

## Install
`teilen` can be installed using `pip` by entering
```bash
pip install teilen
```
It is recommended to use a virtual environment
```bash
python3 -m venv venv
source venv/bin/activate
```

## Run
After installing, run the `teilen`-application with
```bash
teilen <path/to/directory>
```
By default, the web-UI is available at `http://localhost:27183` and bound to `0.0.0.0`.
If you are done, stop by hitting `Ctrl`+`C`.

Run `teilen -h` for a description of command line options like requiring a password or changing the network host/port.

## Update
Run
```bash
pip install teilen --upgrade
```
to get the latest version.

## Environment configuration
The following environment variables can be set to configure `teilen`:

- `WORKING_DIR` [DEFAULT \<cwd>] path to the shared directory (see also the argument to the cli)
- `PASSWORD` [DEFAULT null] optional password to access the share (see also the cli-option `-p`, `--password`)
- `ALLOW_UPLOAD` [DEFAULT 0] whether to allow file uploads (see also the cli-option `--allow-upload`)
- `UPLOAD_LIMIT` [DEFAULT `64*1024*1024`] max file size per uploaded file in bytes (see also the cli-option `--upload-limit`)
- `ARCHIVES_TTL` [DEFAULT `3600`] time-to-live for temporary archive files; older files are cleaned up automatically (see also the cli-option `--archives-ttl`)
- `PORT` [DEFAULT 27183] teilen port (see also the cli-option `--port`)
- `BIND` [DETAULT 0.0.0.0] teilen network host (see also the cli-option `--bind`)
- `TMPDIR` [DEFAULT \<system tmp-directory>] temporary directory where archives are stored

### Running in dev-mode
The development setup can be run locally or through Docker.
Simply run `docker compose up` for a minimal setup that serves the app at `http://localhost:5000` on the host-machine.

The backend is configured with hot-reload.
While the frontend client does not require a build step, there is not auto-reload set up (so reload after updating files).

There is also a `Makefile` for interacting with the Dockerized setup.
