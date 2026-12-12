#include <cstddef>
#include <iostream>
#include <string>
#include <vector>

using namespace std;

int main() {
    string tekstas = "a::b::::c::";
    string skirtukas = "::";
    vector<string> zodziai;
    size_t pradzia = 0, pabaiga;
    while ((pabaiga = tekstas.find(skirtukas, pradzia)) != string::npos) {
        zodziai.push_back(tekstas.substr(pradzia, pabaiga - pradzia));
        pradzia = pabaiga + skirtukas.size();
    }
    zodziai.push_back(tekstas.substr(pradzia));
    cout << "[";
    for (int i = 0; i < zodziai.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << zodziai[i];
    }
    cout << "]" << "\n";
    return 0;
}
