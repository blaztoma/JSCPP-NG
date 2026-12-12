#include <algorithm>
#include <fstream>
#include <iostream>
#include <string>
#include <vector>

using namespace std;

// CSV fields are text. Quoted commas, escaped quotes and multiline fields are supported.
vector<vector<string>> skaityti_csv(istream& failas, char skirtukas = ',', bool be_bom = false) {
    vector<vector<string>> lentele;
    vector<string> eilute;
    string laukas;
    bool kabutese = false, lauko_pradzia = true, pradeta = false;
    char simbolis;
    while (failas.get(simbolis)) {
        if (be_bom && lentele.empty() && eilute.empty() && laukas == "\xEF\xBB\xBF") {
            laukas.clear();
            lauko_pradzia = true;
        }
        if (simbolis == '\r') {
            if (failas.peek() == '\n') failas.get();
            simbolis = '\n';
        }
        if (kabutese) {
            if (simbolis == '"') {
                if (failas.peek() == '"') { failas.get(); laukas += '"'; }
                else kabutese = false;
            } else laukas += simbolis;
        } else if (simbolis == '"' && lauko_pradzia) {
            kabutese = true;
            lauko_pradzia = false;
            pradeta = true;
        } else if (simbolis == skirtukas) {
            eilute.push_back(laukas);
            laukas.clear();
            lauko_pradzia = true;
            pradeta = true;
        } else if (simbolis == '\n') {
            if (pradeta) eilute.push_back(laukas);
            lentele.push_back(eilute);
            eilute.clear();
            laukas.clear();
            lauko_pradzia = true;
            pradeta = false;
        } else {
            laukas += simbolis;
            lauko_pradzia = false;
            pradeta = true;
        }
    }
    if (pradeta) { eilute.push_back(laukas); lentele.push_back(eilute); }
    return lentele;
}

struct Irasas {
    string Name;
    int Age;
    double Score;
    bool Active;
};

int main() {
    ifstream csv_failas("data.csv", ios::binary);
    auto csv_eilutes = skaityti_csv(csv_failas, ';', true);
    auto& antraste = csv_eilutes.at(0);
    int Name_vieta = find(antraste.begin(), antraste.end(), "Name") - antraste.begin();
    int Age_vieta = find(antraste.begin(), antraste.end(), "Age") - antraste.begin();
    int Score_vieta = find(antraste.begin(), antraste.end(), "Score") - antraste.begin();
    int Active_vieta = find(antraste.begin(), antraste.end(), "Active") - antraste.begin();
    vector<Irasas> lentele;
    for (int i = 1; i < csv_eilutes.size(); ++i) {
        auto& laukai = csv_eilutes[i];
        if (laukai.empty()) continue;
        Irasas irasas;
        irasas.Name = laukai.at(Name_vieta);
        string Age_tekstas = laukai.at(Age_vieta);
        Age_tekstas.erase(remove(Age_tekstas.begin(), Age_tekstas.end(), '.'), Age_tekstas.end());
        replace(Age_tekstas.begin(), Age_tekstas.end(), ',', '.');
        irasas.Age = stoi(Age_tekstas);
        string Score_tekstas = laukai.at(Score_vieta);
        Score_tekstas.erase(remove(Score_tekstas.begin(), Score_tekstas.end(), '.'), Score_tekstas.end());
        replace(Score_tekstas.begin(), Score_tekstas.end(), ',', '.');
        irasas.Score = stod(Score_tekstas);
        irasas.Active = (laukai.at(Active_vieta) == "True" || laukai.at(Active_vieta) == "true" || laukai.at(Active_vieta) == "TRUE");
        lentele.push_back(irasas);
    }
    cout << "Name\tAge\tScore\tActive" << "\n";
    for (const Irasas& irasas : lentele) {
        cout << irasas.Name << "\t" << irasas.Age << "\t" << irasas.Score << "\t" << (irasas.Active ? "True" : "False") << "\n";
    }
    return 0;
}
