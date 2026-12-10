import os
import uuid
import pytest
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait

BASE_URL = os.environ.get("APP_URL", "http://notes-app:3000")


@pytest.fixture
def driver():
    opts = Options()
    opts.binary_location = "/usr/bin/chromium"
    opts.add_argument("--headless=new")
    opts.add_argument("--no-sandbox")
    opts.add_argument("--disable-dev-shm-usage")
    opts.add_argument("--window-size=1280,800")
    d = webdriver.Chrome(service=Service("/usr/bin/chromedriver"), options=opts)
    yield d
    d.quit()


def test_home_page_loads(driver):
    driver.get(BASE_URL)
    assert "Wrong Title" in driver.title
    assert driver.find_element(By.ID, "note-form").is_displayed()


def test_add_note_is_saved(driver):
    text = "note-" + uuid.uuid4().hex[:6]
    driver.get(BASE_URL)
    driver.find_element(By.ID, "note-input").send_keys(text)
    driver.find_element(By.ID, "add-btn").click()
    WebDriverWait(driver, 10).until(lambda d: text in d.page_source)
    items = [li.text for li in driver.find_elements(By.CSS_SELECTOR, "#notes li")]
    assert text in items


def test_health_endpoint_reaches_database(driver):
    driver.get(BASE_URL + "/health")
    assert driver.find_element(By.TAG_NAME, "body").text == "ok"
