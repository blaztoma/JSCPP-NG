#include <charconv>
#include <cmath>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

using namespace std;

int main() {
    string s = "2 3 4";
    istringstream eilutes_srautas(s);
    vector<double> skaiciai;
    double skaicius = 0;
    while (eilutes_srautas >> skaicius) {
        skaiciai.push_back(skaicius);
    }
    cout << "[";
    for (int i = 0; i < skaiciai.size(); ++i) {
        if (i > 0) cout << ", ";
        char simboliu_buferis[128];
        const auto konvertavimo_rezultatas = to_chars(simboliu_buferis, simboliu_buferis + sizeof(simboliu_buferis), skaiciai[i]);
        string skaiciaus_tekstas(simboliu_buferis, konvertavimo_rezultatas.ptr);
        if (isfinite(skaiciai[i]) && skaiciaus_tekstas.find_first_of(".eE") == string::npos) skaiciaus_tekstas += ".0";
        cout << skaiciaus_tekstas;
    }
    cout << "]" << "\n";
    return 0;
}
