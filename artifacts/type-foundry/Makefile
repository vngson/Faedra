PYTHON ?= python3

.PHONY: all fonts validate specimen
all: specimen

fonts:
	$(PYTHON) scripts/build.py

validate: fonts
	$(PYTHON) scripts/validate.py

specimen: validate
	$(PYTHON) scripts/build_specimen.py
