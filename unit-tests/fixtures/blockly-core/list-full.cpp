#include <algorithm>
#include <cctype>
#include <cstddef>
#include <functional>
#include <iostream>
#include <numeric>
#include <string>
#include <vector>

using namespace std;

void skaiciu_sarasai() {
    vector<int> skaiciai = {5, 2, 8, 2, 1};
    cout << "Pradinis sąrašas:" << " " << "[";
    for (int i = 0; i < skaiciai.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << skaiciai[i];
    }
    cout << "]" << "\n";
    cout << "Ilgis:" << " " << skaiciai.size() << "\n";
    cout << "Ar tuščias:" << " " << (skaiciai.empty() ? "True" : "False") << "\n";
    cout << "Suma:" << " " << accumulate(skaiciai.begin(), skaiciai.end(), 0) << "\n";
    cout << "Mažiausias:" << " " << *min_element(skaiciai.begin(), skaiciai.end()) << "\n";
    cout << "Didžiausias:" << " " << *max_element(skaiciai.begin(), skaiciai.end()) << "\n";
    cout << "Ar yra 8:" << " " << (find(skaiciai.begin(), skaiciai.end(), 8) != skaiciai.end() ? "True" : "False") << "\n";
    auto rasta = find(skaiciai.begin(), skaiciai.end(), 2);
    int pozicija = -1;
    if (rasta != skaiciai.end()) {
        pozicija = rasta - skaiciai.begin();
    }
    cout << "Pirmo 2 pozicija:" << " " << pozicija << "\n";
    auto rasta_2 = find(skaiciai.rbegin(), skaiciai.rend(), 2);
    int pozicija_2 = -1;
    if (rasta_2 != skaiciai.rend()) {
        pozicija_2 = skaiciai.rend() - rasta_2 - 1;
    }
    cout << "Paskutinio 2 pozicija:" << " " << pozicija_2 << "\n";
    auto rasta_3 = find(skaiciai.begin(), skaiciai.end(), 9);
    int pozicija_3 = -1;
    if (rasta_3 != skaiciai.end()) {
        pozicija_3 = rasta_3 - skaiciai.begin();
    }
    cout << "Nerasto 9 pozicija:" << " " << pozicija_3 << "\n";
    vector<int> dalis(skaiciai.begin() + 1, skaiciai.begin() + 4);
    cout << "Dalis nuo 1 iki 3:" << " " << "[";
    for (int i = 0; i < dalis.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << dalis[i];
    }
    cout << "]" << "\n";
    vector<int> didejanciai = skaiciai;
    stable_sort(didejanciai.begin(), didejanciai.end());
    cout << "Didėjančiai:" << " " << "[";
    for (int i = 0; i < didejanciai.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << didejanciai[i];
    }
    cout << "]" << "\n";
    vector<int> mazejanciai = skaiciai;
    stable_sort(mazejanciai.begin(), mazejanciai.end(), greater<int>());
    cout << "Mažėjančiai:" << " " << "[";
    for (int i = 0; i < mazejanciai.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << mazejanciai[i];
    }
    cout << "]" << "\n";
    cout << "Pradinis nepakito:" << " " << "[";
    for (int i = 0; i < skaiciai.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << skaiciai[i];
    }
    cout << "]" << "\n";
}

void keitimas_ir_ciklas() {
    int elementas = 0;
    int pirmas = 0;
    vector<int> vidurys;
    int paskutinis = 0;
    vector<int> keiciamas = {5, 2, 8, 2, 1};
    keiciamas.push_back(9);
    keiciamas.insert(keiciamas.begin() + 1, 7);
    keiciamas[0] = 4;
    cout << "Po įterpimo ir keitimo:" << " " << "[";
    for (int i = 0; i < keiciamas.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << keiciamas[i];
    }
    cout << "]" << "\n";
    int paimtas = keiciamas.back();
    keiciamas.pop_back();
    cout << "Paimtas paskutinis:" << " " << paimtas << "\n";
    keiciamas.erase(keiciamas.begin());
    cout << "Po pašalinimo:" << " " << "[";
    for (int i = 0; i < keiciamas.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << keiciamas[i];
    }
    cout << "]" << "\n";
    int suma = 0;
    for (int i = 0; i < keiciamas.size(); ++i) {
        elementas = keiciamas[i];
        suma += elementas;
    }
    cout << "Suma su ciklu:" << " " << suma << "\n";
    pirmas = keiciamas.front();
    vidurys.assign(keiciamas.begin() + 1, keiciamas.end() - 1);
    paskutinis = keiciamas.back();
    cout << "Pirmas:" << " " << pirmas << "\n";
    cout << "Vidurys:" << " " << "[";
    for (int i = 0; i < vidurys.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << vidurys[i];
    }
    cout << "]" << "\n";
    cout << "Paskutinis:" << " " << paskutinis << "\n";
    vector<int> pakartotas(4, 3);
    cout << "Pakartotas:" << " " << "[";
    for (int i = 0; i < pakartotas.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << pakartotas[i];
    }
    cout << "]" << "\n";
}

void teksto_sarasai() {
    string tekstas = "b,A,a,B,aa";
    string skirtukas = ",";
    vector<string> zodziai;
    size_t pradzia = 0, pabaiga;
    while ((pabaiga = tekstas.find(skirtukas, pradzia)) != string::npos) {
        zodziai.push_back(tekstas.substr(pradzia, pabaiga - pradzia));
        pradzia = pabaiga + skirtukas.size();
    }
    zodziai.push_back(tekstas.substr(pradzia));
    cout << "Žodžiai:" << " " << "[";
    for (int i = 0; i < zodziai.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << zodziai[i];
    }
    cout << "]" << "\n";
    vector<string> pagal_raides = zodziai;
    stable_sort(pagal_raides.begin(), pagal_raides.end());
    cout << "Pagal raidžių kodus:" << " " << "[";
    for (int i = 0; i < pagal_raides.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << pagal_raides[i];
    }
    cout << "]" << "\n";
    vector<string> be_dydzio = zodziai;
    stable_sort(be_dydzio.begin(), be_dydzio.end(), [](string pirmas_2, string antras) {
        for (char& raide : pirmas_2) {
            raide = tolower(raide);
        }
        for (char& raide_2 : antras) {
            raide_2 = tolower(raide_2);
        }
        return pirmas_2 < antras;
    });
    cout << "Neatsižvelgiant į dydį:" << " " << "[";
    for (int i = 0; i < be_dydzio.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << be_dydzio[i];
    }
    cout << "]" << "\n";
    vector<string> atvirksciai = zodziai;
    stable_sort(atvirksciai.begin(), atvirksciai.end(), [](string pirmas_3, string antras_2) {
        for (char& raide_3 : pirmas_3) {
            raide_3 = tolower(raide_3);
        }
        for (char& raide_4 : antras_2) {
            raide_4 = tolower(raide_4);
        }
        return pirmas_3 > antras_2;
    });
    cout << "Atvirkščiai be dydžio:" << " " << "[";
    for (int i = 0; i < atvirksciai.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << atvirksciai[i];
    }
    cout << "]" << "\n";
    string sujungti;
    for (int i = 0; i < be_dydzio.size(); ++i) {
        if (i > 0) sujungti += " | ";
        sujungti += be_dydzio[i];
    }
    cout << "Sujungti:" << " " << sujungti << "\n";
    cout << "Žodžiai nepakito:" << " " << "[";
    for (int i = 0; i < zodziai.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << zodziai[i];
    }
    cout << "]" << "\n";
}

int main() {
    skaiciu_sarasai();
    keitimas_ir_ciklas();
    teksto_sarasai();
    return 0;
}
