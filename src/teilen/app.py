"""teilen-backend definition."""

import sys
from pathlib import Path
import socket
import urllib.request
from importlib.metadata import version

from teilen.webcan import App
from teilen import api
from teilen.config import AppConfig


def load_callback_url_options(config: AppConfig) -> list[dict]:
    """
    Returns a list of IP-addresses with a name.

    Every record contains the fields 'name' and 'address'.
    """
    options = [
        {"address": "http://localhost", "name": "local"},
    ]

    # get LAN-address (https://stackoverflow.com/a/28950776)
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    s.settimeout(0)
    try:
        s.connect(("10.254.254.254", 1))
        options.append({"address": "http://" + s.getsockname()[0], "name": "LAN"})
    # pylint: disable=broad-exception-caught
    except Exception:
        pass
    finally:
        s.close()

    # get global IP
    if config.bind == "0.0.0.0":
        try:
            with urllib.request.urlopen("https://api.ipify.org", timeout=1) as response:
                options.append(
                    {
                        "address": "http://" + response.read().decode("utf-8"),
                        "name": "global",
                    }
                )
        # pylint: disable=broad-exception-caught
        except Exception:
            pass

    return options


def print_welcome_message(config: AppConfig) -> None:
    """Prints welcome message to stdout."""
    url_options = load_callback_url_options(config)
    lines = (
        (["Running in dev-mode."] if config.mode == "dev" else [])
        + [
            "Your teilen-instance will be available shortly.",
            "",
            "The contents of the following directory will be available:",
            (
                str(config.working_dir)[:30] + "..." + str(config.working_dir)[-30:]
                if len(str(config.working_dir)) > 70
                else str(config.working_dir)
            ),
        ]
        + (["Password protection is enabled."] if config.password is not None else [])
        + (["File upload is enabled."] if config.allow_upload else [])
        + (
            ["", "The following addresses have been detected automatically:"]
            if url_options
            else []
        )
        + list(
            map(
                lambda o: f" * {o['name']}: {o['address']}:{config.port}",
                url_options,
            )
        )
    )
    delimiter = "#" * (max(map(len, lines)) + 4)
    print(delimiter)
    for line in lines:
        print(f"# {line}{' '*(len(delimiter) - len(line) - 4)} #")
    print(delimiter)


def app_factory(config: AppConfig) -> App:
    """Returns teilen app."""

    app_ = App()

    app_.register("/api/v1", api.AuthHandler(config))
    app_.register("/api/v1", api.ConfigurationHandler(config))
    app_.register("/api/v1", api.ItemsHandler(config))
    archive_handler = api.ArchiveHandler(config)
    archive_handler.plan_cleanup()
    app_.register("/api/v1", archive_handler)
    app_.register("/api/v1", api.UploadHandler(config, max_content_length=config.upload_limit))
    app_.register(
        "/files", api.ProtectedStaticHandler(config, target=config.working_dir)
    )

    app_.serve_static("/static", config.static_path)
    app_.fallback(api.FallbackHandler(config.static_path / "index.html"))

    return app_


def parse_cmdline_args(config: AppConfig):
    """Update config using command line arguments."""

    if "-h" in sys.argv or "--help" in sys.argv:
        print(
            f"""Open a teilen-share
Software version: {version("teilen")}

Usage: teilen [options] [path]

Options:
  -h, --help                        Output this message and exit.
  -p, --password                    Set a password-requirement for this
                                    share.
  --archives-ttl                    Set time to live for temporary archives
                                    (multi-file downloads) in seconds.
                                    [Default {config.archives_ttl}]
  --allow-upload                    Allow file uploads.
                                    [Default {config.allow_upload}]
  --upload-limit                    Set a specific maximum file size for
                                    uploads in bytes.
                                    [Default {config.upload_limit}]
  --port                            Set a specific port to run on.
                                    [Default {config.port}]
  --bind                            Set a specific network host to run on.
                                    [Default {config.bind}]

Arguments:
  path                              path to the directory that is shared
                                    [Default current working directory]
""",
            end="",
        )
        sys.exit(0)

    index = 1
    while True:
        if index >= len(sys.argv):
            break

        # password
        if sys.argv[index] in ["-p", "--password"]:
            if len(sys.argv) <= index + 1:
                print(
                    "\033[1;31mERROR\033[0m: "
                    + f"Missing value for option '{sys.argv[index]}'.",
                    file=sys.stderr,
                )
                sys.exit(1)
            config.password = sys.argv[index + 1]
            index += 2
            continue

        # archives ttl
        if sys.argv[index] in ["--archives-ttl"]:
            if len(sys.argv) <= index + 1:
                print(
                    "\033[1;31mERROR\033[0m: "
                    + f"Missing value for option '{sys.argv[index]}'.",
                    file=sys.stderr,
                )
                sys.exit(1)
            config.archives_ttl = float(sys.argv[index + 1])
            index += 2
            continue

        # allow upload
        if sys.argv[index] in ["--allow-upload"]:
            config.allow_upload = True
            index += 1
            continue

        # upload limit
        if sys.argv[index] in ["--upload-limit"]:
            if len(sys.argv) <= index + 1:
                print(
                    "\033[1;31mERROR\033[0m: "
                    + f"Missing value for option '{sys.argv[index]}'.",
                    file=sys.stderr,
                )
                sys.exit(1)
            config.upload_limit = int(sys.argv[index + 1])
            index += 2
            continue

        # port
        if sys.argv[index] in ["--port"]:
            if len(sys.argv) <= index + 1:
                print(
                    "\033[1;31mERROR\033[0m: "
                    + f"Missing value for option '{sys.argv[index]}'.",
                    file=sys.stderr,
                )
                sys.exit(1)
            config.port = sys.argv[index + 1]
            index += 2
            continue

        # bind
        if sys.argv[index] in ["--bind"]:
            if len(sys.argv) <= index + 1:
                print(
                    "\033[1;31mERROR\033[0m: "
                    + f"Missing value for option '{sys.argv[index]}'.",
                    file=sys.stderr,
                )
                sys.exit(1)
            config.bind = sys.argv[index + 1]
            index += 2
            continue

        if sys.argv[index].startswith("-"):
            print(
                f"Unknown command line option '{sys.argv[index]}'.",
                file=sys.stderr,
            )
            sys.exit(1)

        # working directory (should by the last and a singular argument)
        if len(sys.argv) > index + 1:
            print(
                "\033[1;31mERROR\033[0m: " + f"Unknown option '{sys.argv[index]}'.",
                file=sys.stderr,
            )
            sys.exit(1)
        config.working_dir = Path(sys.argv[index]).resolve()
        index += 1


def run(app=None, config=None):
    """Run app."""
    # load default config
    if not config:
        config = AppConfig()

    # parse command line arguments
    parse_cmdline_args(config)

    # load default app
    if not app:
        app = app_factory(config)

    # not intended for production
    if config.mode != "prod":
        print(
            "\033[1;33mERROR\033[0m: " + f"Running in unexpected MODE '{config.mode}'.",
            file=sys.stderr,
        )
        return

    app.set_on_startup(lambda _: print_welcome_message(config))

    app.run(config.bind, config.port)
