#include <cstddef>
#include <iostream>
#include <string>
#include <vector>
#include <map>

using namespace std;

int main() {
    string vardas = "";
    int kiekis = 0;
    map<string, int> kartai = {{"Jonas", 0}, {"Ona", 0}};
    vector<string> kartai_raktai = {"Jonas", "Ona"};
    cout << "Vardai: ";
    string tekstas = "";
    getline(cin, tekstas);
    string tekstas_2 = tekstas;
    string skirtukas = ",";
    vector<string> zodziai;
    size_t pradzia = 0, pabaiga;
    while ((pabaiga = tekstas_2.find(skirtukas, pradzia)) != string::npos) {
        zodziai.push_back(tekstas_2.substr(pradzia, pabaiga - pradzia));
        pradzia = pabaiga + skirtukas.size();
    }
    zodziai.push_back(tekstas_2.substr(pradzia));
    for (int i = 0; i < zodziai.size(); ++i) {
        vardas = zodziai[i];
        if (kartai.count(vardas) == 0) kartai_raktai.push_back(vardas);
        kartai[vardas] = ((kartai.count(vardas) ? kartai.at(vardas) : 0) + 1);
    }
    for (int i = 0; i < kartai_raktai.size(); ++i) {
        vardas = kartai_raktai[i];
        kiekis = kartai.at(kartai_raktai[i]);
        cout << vardas << ": " << kiekis << "\n";
    }
    return 0;
}
