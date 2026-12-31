.DEFAULT_GOAL := help

JEKYLL ?= jekyll
HOST ?= 127.0.0.1
PORT ?= 4000
DESTINATION ?= _site

.PHONY: help doctor serve build check clean

help:
	@echo "Available commands:"
	@echo "  make doctor  Check the Jekyll site for common issues"
	@echo "  make serve   Serve locally at http://$(HOST):$(PORT)"
	@echo "  make build   Build the site into $(DESTINATION)"
	@echo "  make check   Run doctor, then build the site"
	@echo "  make clean   Remove Jekyll-generated output"

doctor:
	$(JEKYLL) doctor

serve:
	$(JEKYLL) serve --host $(HOST) --port $(PORT) --livereload

build:
	$(JEKYLL) build --destination "$(DESTINATION)"

check: doctor
	$(JEKYLL) build --destination "$(DESTINATION)"

clean:
	$(JEKYLL) clean
