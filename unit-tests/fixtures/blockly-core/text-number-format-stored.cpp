#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>

using namespace std;

int main() {
    ostringstream teksto_srautas;
    teksto_srautas << fixed << setprecision(2) << 2.5;
    auto suformatuotas_skaicius = teksto_srautas.str();
    string s = suformatuotas_skaicius;
    cout << s << "\n";
    return 0;
}
