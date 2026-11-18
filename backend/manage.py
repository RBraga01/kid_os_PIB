"""Set or recover the parent PIN from the device's terminal."""
from argparse import ArgumentParser
import asyncio
from getpass import getpass

from parent_access import set_local_pin


def main() -> None:
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=["set-pin"])
    parser.parse_args()
    pin = getpass("PIN (four digits): ")
    if pin != getpass("Confirm PIN: "):
        parser.exit(1, "PINs do not match.\n")
    try:
        asyncio.run(set_local_pin(pin))
    except ValueError as exc:
        parser.exit(1, f"{exc}\n")
    print("PIN saved. Existing parent sessions have been invalidated.")


if __name__ == "__main__":
    main()
